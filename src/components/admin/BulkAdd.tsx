"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { Field, Help, Switch } from "./ui";
import { bulkAddVideos, uploadImageAction, type BulkItem } from "@/app/admin/actions";
import { parseVideoLink } from "@/lib/media";
import DriveUpload from "./DriveUpload";

type Cat = { id: string; label: string };
type Row = BulkItem & { key: string; line?: number; problem?: string; uploading?: boolean };

const PROVIDER: Record<string, string> = { youtube: "YouTube", vimeo: "Vimeo", drive: "Google Drive", file: "Video file" };
const MAX = 50;

/** Read CSV text (commas or semicolons, quoted cells, Excel's BOM) into rows of cells. */
function parseCsv(text: string): string[][] {
  text = text.replace(/^﻿/, "");
  const first = text.split(/\r?\n/)[0] || "";
  const sep = (first.match(/;/g)?.length || 0) > (first.match(/,/g)?.length || 0) ? ";" : ",";
  const rows: string[][] = []; let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === sep) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}

const COLS: Record<string, keyof BulkItem> = {
  videolink: "url", link: "url", url: "url", video: "url", videourl: "url",
  title: "title", name: "title",
  shape: "format", format: "format",
  categories: "categories", category: "categories",
  thumbnaillink: "thumbnailUrl", thumbnail: "thumbnailUrl", thumbnailurl: "thumbnailUrl", cover: "thumbnailUrl",
  showonhome: "onHome", home: "onHome", onhome: "onHome",
  platformtag: "platformTag", platform: "platformTag", tag: "platformTag",
  length: "duration", duration: "duration",
  caption: "caption",
};

function rowsFromCsv(text: string): { rows: Row[]; error?: string } {
  const cells = parseCsv(text);
  if (cells.length < 2) return { rows: [], error: "The file is empty. It needs a header row and at least one video row." };
  const head = cells[0].map((h) => COLS[h.toLowerCase().replace(/[^a-z]/g, "")]);
  if (!head.includes("url")) return { rows: [], error: 'No "video_link" column found. Start from the example CSV.' };
  const rows = cells.slice(1).map((c, i): Row => {
    const r: Row = { key: `csv-${i}`, url: "", line: i + 2 };
    head.forEach((k, j) => {
      const v = (c[j] || "").trim();
      if (!k || !v) return;
      if (k === "categories") r.categories = v.split(/[|;,]/).map((x) => x.trim()).filter(Boolean);
      else if (k === "onHome") r.onHome = /^(y|yes|true|1|on)$/i.test(v);
      else (r as any)[k] = v;
    });
    return check(r);
  });
  return { rows };
}

function check(r: Row): Row {
  if (!r.url) return { ...r, problem: "No video link in this row." };
  if (/PASTE-/i.test(r.url)) return { ...r, problem: "Example row: put your real video link here." };
  if (!parseVideoLink(r.url)) return { ...r, problem: "Link not recognised. Use YouTube, Vimeo or Google Drive." };
  return { ...r, problem: undefined };
}

export default function BulkAdd({ cats, onDone, onClose, driveReady = false }: { cats: Cat[]; onDone: (added: any[]) => void; onClose: () => void; driveReady?: boolean }) {
  const [mode, setMode] = useState<"links" | "csv" | "files">("links");
  const [text, setText] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [fileName, setFileName] = useState("");
  const [csvError, setCsvError] = useState("");
  const [format, setFormat] = useState<"auto" | "vertical" | "horizontal">("auto");
  const [picked, setPicked] = useState<string[]>([]);
  const [onHome, setOnHome] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ added: number; failed: number; warnings: string[] } | null>(null);
  const csvIn = useRef<HTMLInputElement>(null);
  const thumbIn = useRef<HTMLInputElement>(null);
  const thumbFor = useRef<string>("");

  // pasted links -> rows, keeping titles and thumbnails already set for the same link
  useEffect(() => {
    if (mode !== "links") return;
    const links = Array.from(new Set(text.split(/\s+/).map((l) => l.trim()).filter(Boolean)));
    setRows((prev) => links.map((url) => prev.find((r) => r.url === url) ?? check({ key: `l-${url}`, url })));
  }, [text, mode]);

  const ready = rows.filter((r) => !r.problem);
  const patch = (key: string, p: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...p } : r)));
  const drop = (key: string) => {
    const r = rows.find((x) => x.key === key);
    setRows((rs) => rs.filter((x) => x.key !== key));
    if (mode === "links" && r) setText((t) => t.split(/\s+/).filter((l) => l.trim() && l.trim() !== r.url).join("\n"));
  };

  function switchMode(m: "links" | "csv" | "files") { setMode(m); setRows([]); setText(""); setFileName(""); setCsvError(""); setResult(null); }

  async function loadCsv(f: File) {
    setResult(null); setFileName(f.name);
    if (f.size > 1024 * 1024) { setCsvError("That file is too big. Keep it under 1 MB and 50 videos."); setRows([]); return; }
    const { rows: r, error } = rowsFromCsv(await f.text());
    setCsvError(error || (r.length > MAX ? `Only the first ${MAX} rows are used. Split the rest into another file.` : ""));
    setRows(r.slice(0, MAX));
  }

  async function uploadThumb(f: File) {
    const key = thumbFor.current;
    patch(key, { uploading: true });
    const fd = new FormData(); fd.append("file", f);
    const r = await uploadImageAction(fd).catch(() => ({ error: "Upload failed" } as { url?: string; error?: string }));
    patch(key, { uploading: false, ...(r.url ? { thumbnailUrl: r.url } : {}) });
    if (r.error) setResult({ added: 0, failed: 0, warnings: [r.error] });
  }

  async function run() {
    setBusy(true); setResult(null);
    try {
      const items: BulkItem[] = ready.slice(0, MAX).map(({ key, line, problem, uploading, ...it }) => it);
      const r = await bulkAddVideos(items, { format, categories: picked, onHome });
      onDone(r.added);
      const bad = new Map(r.failed.map((f) => [f.url, f.reason]));
      const done = new Set(r.added.map((v: any) => v.videoUrl));
      setRows((rs) => rs.filter((x) => !done.has(x.url)).map((x) => (bad.has(x.url) ? { ...x, problem: bad.get(x.url) } : x)));
      if (mode === "links") setText((t) => t.split(/\s+/).filter((l) => l.trim() && !done.has(l.trim())).join("\n"));
      setResult({ added: r.added.length, failed: r.failed.length, warnings: r.warnings });
    } catch { setResult({ added: 0, failed: ready.length, warnings: ["Something went wrong. Try again."] }); }
    setBusy(false);
  }

  return (
    <section className="card mb-5 flex min-w-0 flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><h2 className="m-0 flex items-center gap-2 font-display text-xl font-extrabold tracking-[-0.02em]">Bulk add videos <Help title="Bulk add videos">Three ways:<br /><b>Paste links:</b> one YouTube, Vimeo or Google Drive link per line.<br /><b>Upload files:</b> pick video files from your computer. They go to the company Google Drive and their links are filled in for you.<br /><b>Upload CSV:</b> a spreadsheet with one video per row. Download the example, fill it in Excel or Google Sheets, save as CSV and upload it.<br />Every video shows in the list below. Change its title or press <b>Thumbnail</b> to upload its picture, then press <b>Add</b>.</Help></h2>
          <p className="m-0 mt-1 text-sm text-body">Up to {MAX} videos at a time. Titles and covers come from YouTube and Vimeo if you leave them empty.</p></div>
        <button type="button" onClick={onClose} aria-label="Close bulk add" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-2 bg-white"><Icon name="x" size={18} stroke={2.2} /></button>
      </div>

      <div role="tablist" aria-label="How to add" className="flex gap-1 self-start rounded-full bg-mist p-1">
        {(["links", "csv", "files"] as const).map((m) => (
          <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => switchMode(m)} className={`min-h-10 rounded-full px-3.5 text-sm font-semibold min-[420px]:px-4 ${mode === m ? "bg-white text-ink shadow-sm" : "text-body"}`}>{m === "links" ? "Paste links" : m === "csv" ? "Upload CSV" : "Upload files"}</button>
        ))}
      </div>

      {mode === "links" ? (
        <Field label={`Video links (up to ${MAX})`} id="bulk-links" hint={rows.length ? `${ready.length} of ${rows.length} links look right` : "YouTube, Vimeo or Google Drive links"}
          help={<>Copy each video link from YouTube, Vimeo or Google Drive and paste them here, one under the other. Google Drive files must be shared as &quot;Anyone with the link&quot;.</>}>
          <textarea id="bulk-links" rows={5} value={text} onChange={(e) => { setText(e.target.value); setResult(null); }} className="field font-mono text-[13px]" placeholder={"https://youtu.be/...\nhttps://vimeo.com/...\nhttps://drive.google.com/file/d/.../view"} />
        </Field>
      ) : mode === "files" ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-[#D9CEF5] bg-[#FBF9FF] p-4">
          <p className="m-0 flex items-center gap-1.5 text-sm text-body">Pick one or many video files. Each goes to the company Google Drive folder, then shows in the list below with its title, shape and a thumbnail from its first second. <Help title="Upload files">Files upload one after another. Keep this page open until all say Uploaded. You can still change each title or thumbnail in the list, then press <b>Add</b>. Drive needs a few minutes after upload before a video plays on the site.</Help></p>
          <DriveUpload ready={driveReady} multiple onUploaded={(u) => setRows((rs) => [...rs, { key: `f-${u.link}`, url: u.link, title: u.title, format: u.vertical === null ? undefined : u.vertical ? "vertical" : "horizontal", thumbnailUrl: u.thumbnailUrl || undefined }])} />
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-[#D9CEF5] bg-[#FBF9FF] p-4">
          <ol className="m-0 flex list-decimal flex-col gap-1 pl-5 text-sm text-body">
            <li>Download the example CSV and open it in Excel or Google Sheets.</li>
            <li>Replace the example rows with your videos. Only <b>video_link</b> is required.</li>
            <li>Save as CSV and upload it here.</li>
          </ol>
          <div className="flex flex-wrap gap-2">
            <a href="/example-videos.csv" download="example-videos.csv" className="btn btn-soft min-h-11 px-4 text-sm no-underline"><Icon name="download" size={16} />Download example CSV</a>
            <input ref={csvIn} type="file" accept=".csv,text/csv" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) loadCsv(f); e.target.value = ""; }} />
            <button type="button" onClick={() => csvIn.current?.click()} className="btn btn-dark min-h-11 px-4 text-sm"><Icon name="upload" size={16} />{fileName ? "Upload another CSV" : "Upload CSV"}</button>
          </div>
          {fileName && <span className="break-all text-xs text-muted">{fileName}: {rows.length} row{rows.length === 1 ? "" : "s"}, {ready.length} ready</span>}
          {csvError && <p role="alert" className="m-0 text-sm font-medium text-pink-d">{csvError}</p>}
          <details className="text-sm text-body"><summary className="cursor-pointer font-semibold text-ink">What goes in each column?</summary>
            <ul className="mb-0 mt-2 flex list-disc flex-col gap-1 pl-5">
              <li><b>video_link</b> (required): YouTube, Vimeo or Google Drive link.</li>
              <li><b>title</b>: leave empty to take it from YouTube or Vimeo.</li>
              <li><b>shape</b>: vertical (9:16) or horizontal (16:9).</li>
              <li><b>categories</b>: names exactly as in Categories, split with | e.g. Video ads|UGC &amp; AI. Yours: {cats.map((c) => c.label).join(", ")}.</li>
              <li><b>thumbnail_link</b>: link to a picture (JPG/PNG), or a Google Drive image shared as &quot;Anyone with the link&quot;. Empty = the video&apos;s own cover.</li>
              <li><b>show_on_home</b>: yes or no.</li>
              <li><b>platform_tag</b>, <b>length</b>, <b>caption</b>: the labels shown on the card, e.g. Meta ad, 0:32.</li>
            </ul>
          </details>
        </div>
      )}

      {rows.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="label">Videos to add ({ready.length})</span>
          <input ref={thumbIn} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadThumb(f); e.target.value = ""; }} />
          <ul className="m-0 flex max-h-[520px] list-none flex-col gap-2 overflow-y-auto p-0">
            {rows.map((r) => {
              const m = parseVideoLink(r.url);
              const pic = r.thumbnailUrl || m?.thumb || "";
              return (
                <li key={r.key} className={`flex min-w-0 items-center gap-3 rounded-xl border p-2.5 ${r.problem ? "border-[#FBCFE8] bg-[#FFF5FA]" : "border-[#EFE9F8] bg-white"}`}>
                  <div className="relative h-[54px] w-[96px] shrink-0 overflow-hidden rounded-lg bg-mist">
                    {pic && <img src={pic} alt="" className="h-full w-full object-cover" />}
                    {!pic && <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-muted">{m ? "Auto cover" : "—"}</span>}
                    {r.thumbnailUrl && <span className="absolute bottom-0.5 left-0.5 rounded bg-violet px-1 text-[9px] font-bold uppercase text-white">Yours</span>}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    {r.problem ? <span className="text-sm font-semibold text-pink-d">{r.line ? `Row ${r.line}: ` : ""}{r.problem}</span> :
                      <input aria-label="Title" value={r.title || ""} onChange={(e) => patch(r.key, { title: e.target.value })} placeholder={m && (m.provider === "youtube" || m.provider === "vimeo") ? `Title from ${PROVIDER[m.provider]}` : "Video title"} className="field min-h-10 py-1.5 text-sm" />}
                    <span className="truncate text-xs text-muted">{m ? `${PROVIDER[m.provider]} · ` : ""}{r.url || "(empty)"}{r.format ? ` · ${r.format}` : ""}{r.categories?.length ? ` · ${r.categories.join(", ")}` : ""}</span>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1 min-[520px]:flex-row">
                    {!r.problem && <button type="button" onClick={() => { thumbFor.current = r.key; thumbIn.current?.click(); }} disabled={r.uploading} className="btn btn-soft min-h-10 px-3 text-xs"><Icon name="upload" size={14} />{r.uploading ? "…" : "Thumbnail"}</button>}
                    <button type="button" onClick={() => drop(r.key)} aria-label={`Remove ${r.title || r.url}`} className="flex min-h-10 items-center justify-center rounded-full px-2 text-muted hover:text-pink-d"><Icon name="x" size={16} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="grid gap-4 min-[700px]:grid-cols-2">
        <Field label="Shape" id="bulk-format" help={<>Used for videos without their own shape. Vertical is 9:16 (Reels, TikTok, Shorts). Horizontal is 16:9 (YouTube, demos). &quot;Decide for me&quot; makes YouTube Shorts vertical and the rest horizontal.</>}>
          <select id="bulk-format" value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="field">
            <option value="auto">Decide for me</option><option value="vertical">All vertical (9:16)</option><option value="horizontal">All horizontal (16:9)</option>
          </select>
        </Field>
        <div className="flex items-center justify-between gap-3 self-end rounded-xl bg-mist px-3 py-1"><span className="text-sm font-semibold">Show them on the home page</span><Switch on={onHome} onChange={setOnHome} label="Show on home page" /></div>
      </div>
      <fieldset className="m-0 flex flex-col gap-2 rounded-2xl border border-[#EFE9F8] p-3"><legend className="label px-1">Categories for videos without their own (optional)</legend>
        <div className="flex flex-wrap gap-2">{cats.map((c) => { const on = picked.includes(c.id); return <button key={c.id} type="button" aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== c.id) : [...picked, c.id])} className={`min-h-10 rounded-full border px-3.5 text-sm font-semibold ${on ? "border-violet bg-[#EDE4FF] text-violet-d" : "border-line-2 bg-white text-body"}`}>{c.label}</button>; })}</div>
      </fieldset>
      {result && (
        <div role="status" className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${result.failed || result.warnings.length ? "bg-[#FFF4DB] text-[#7C4A03]" : "bg-[#DCF8EA] text-[#065F46]"}`}>
          Added {result.added} video{result.added === 1 ? "" : "s"}.{result.failed ? ` ${result.failed} could not be added: see the pink rows above.` : ""}
          {result.warnings.length > 0 && <ul className="mb-0 mt-1.5 flex list-disc flex-col gap-0.5 pl-5 font-normal">{result.warnings.slice(0, 8).map((w, i) => <li key={i}>{w}</li>)}</ul>}
        </div>
      )}
      <div className="flex flex-wrap gap-2.5">
        <button type="button" onClick={run} disabled={busy || !ready.length || rows.some((r) => r.uploading)} className="btn btn-dark min-h-11 px-5 text-sm disabled:opacity-50"><Icon name="plus" size={16} />{busy ? "Adding…" : `Add ${ready.length || ""} video${ready.length === 1 ? "" : "s"}`}</button>
        <button type="button" onClick={onClose} className="btn btn-soft min-h-11 px-5 text-sm">Done</button>
      </div>
    </section>
  );
}
