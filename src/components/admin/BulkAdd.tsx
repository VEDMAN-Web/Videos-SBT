"use client";
import { useState } from "react";
import Icon from "@/components/Icon";
import { Field, Switch } from "./ui";
import { bulkAddVideos } from "@/app/admin/actions";
import { parseVideoLink } from "@/lib/media";

type Cat = { id: string; label: string };

export default function BulkAdd({ cats, onDone, onClose }: { cats: Cat[]; onDone: (added: any[]) => void; onClose: () => void }) {
  const [text, setText] = useState("");
  const [format, setFormat] = useState<"auto" | "vertical" | "horizontal">("auto");
  const [picked, setPicked] = useState<string[]>([]);
  const [onHome, setOnHome] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ added: number; failed: string[] } | null>(null);
  const links = Array.from(new Set(text.split(/\s+/).filter(Boolean)));
  const good = links.filter((l) => parseVideoLink(l)).length;

  async function run() {
    setBusy(true); setResult(null);
    try {
      const r = await bulkAddVideos(text, { format, categories: picked, onHome });
      setResult({ added: r.added.length, failed: r.failed });
      onDone(r.added);
      if (!r.failed.length) setText("");
      else setText(r.failed.join("\n"));
    } catch { setResult({ added: 0, failed: ["Something went wrong. Try again."] }); }
    setBusy(false);
  }

  return (
    <section className="card mb-5 flex flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div><h2 className="m-0 font-display text-xl font-extrabold tracking-[-0.02em]">Bulk add videos</h2><p className="m-0 mt-1 text-sm text-body">Paste many links at once, one per line. Titles and thumbnails are filled in for YouTube and Vimeo. You can edit each video afterwards.</p></div>
        <button type="button" onClick={onClose} aria-label="Close bulk add" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-2 bg-white"><Icon name="x" size={18} stroke={2.2} /></button>
      </div>
      <Field label="Video links (up to 50)" id="bulk-links" hint={links.length ? `${good} of ${links.length} links look right` : "YouTube, Vimeo or Google Drive links"}
        help={<>Copy each video link from YouTube, Vimeo or Google Drive and paste them here, one under the other. Google Drive files must be shared as &quot;Anyone with the link&quot;. Wrong links are kept in the box so you can fix them.</>}>
        <textarea id="bulk-links" rows={7} value={text} onChange={(e) => setText(e.target.value)} className="field font-mono text-[13px]" placeholder={"https://youtu.be/...\nhttps://vimeo.com/...\nhttps://drive.google.com/file/d/.../view"} />
      </Field>
      <div className="grid gap-4 min-[700px]:grid-cols-2">
        <Field label="Shape" id="bulk-format" help={<>Vertical is 9:16 (Reels, TikTok, Shorts). Horizontal is 16:9 (YouTube, demos). &quot;Decide for me&quot; makes YouTube Shorts links vertical and everything else horizontal.</>}>
          <select id="bulk-format" value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="field">
            <option value="auto">Decide for me</option><option value="vertical">All vertical (9:16)</option><option value="horizontal">All horizontal (16:9)</option>
          </select>
        </Field>
        <div className="flex items-center justify-between gap-3 rounded-xl bg-mist px-3 py-1 self-end"><span className="text-sm font-semibold">Show them on the home page</span><Switch on={onHome} onChange={setOnHome} label="Show on home page" /></div>
      </div>
      <fieldset className="m-0 flex flex-col gap-2 rounded-2xl border border-[#EFE9F8] p-3"><legend className="label px-1">Categories for all of them (optional)</legend>
        <div className="flex flex-wrap gap-2">{cats.map((c) => { const on = picked.includes(c.id); return <button key={c.id} type="button" aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== c.id) : [...picked, c.id])} className={`min-h-10 rounded-full border px-3.5 text-sm font-semibold ${on ? "border-violet bg-[#EDE4FF] text-violet-d" : "border-line-2 bg-white text-body"}`}>{c.label}</button>; })}</div>
      </fieldset>
      {result && <p role="status" className={`m-0 rounded-xl px-3.5 py-2.5 text-sm font-medium ${result.failed.length ? "bg-[#FFF4DB] text-[#7C4A03]" : "bg-[#DCF8EA] text-[#065F46]"}`}>Added {result.added} video{result.added === 1 ? "" : "s"}.{result.failed.length ? ` ${result.failed.length} link${result.failed.length === 1 ? "" : "s"} could not be added and ${result.failed.length === 1 ? "is" : "are"} left in the box.` : ""}</p>}
      <div className="flex flex-wrap gap-2.5">
        <button type="button" onClick={run} disabled={busy || !good} className="btn btn-dark min-h-11 px-5 text-sm disabled:opacity-50"><Icon name="plus" size={16} />{busy ? "Adding…" : `Add ${good || ""} video${good === 1 ? "" : "s"}`}</button>
        <button type="button" onClick={onClose} className="btn btn-soft min-h-11 px-5 text-sm">Done</button>
      </div>
    </section>
  );
}
