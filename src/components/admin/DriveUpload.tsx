"use client";
import { useRef, useState } from "react";
import Icon from "@/components/Icon";
import { uploadImageAction } from "@/app/admin/actions";
import { frameFromFile, titleFromFile, uploadToDrive, type UploadHandle } from "@/lib/driveUpload";

export type Uploaded = { link: string; title: string; vertical: boolean | null; thumbnailUrl: string };

/** Upload one or many video files to Google Drive. Each finished file gives its share link, a title from the file name and a thumbnail from its first second. */
export default function DriveUpload({ ready, multiple = false, onUploaded, compact = false }: { ready: boolean; multiple?: boolean; onUploaded: (u: Uploaded) => void; compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [jobs, setJobs] = useState<{ name: string; pct: number; state: "up" | "ok" | "err"; msg?: string; h?: UploadHandle }[]>([]);
  const busy = jobs.some((j) => j.state === "up");

  async function run(files: File[]) {
    const start = jobs.length;
    setJobs((js) => [...js, ...files.map((f) => ({ name: f.name, pct: 0, state: "up" as const }))]);
    for (let i = 0; i < files.length; i++) {
      const f = files[i], idx = start + i;
      const upd = (p: Partial<(typeof jobs)[number]>) => setJobs((js) => js.map((j, k) => (k === idx ? { ...j, ...p } : j)));
      if (!f.type.startsWith("video/")) { upd({ state: "err", msg: "Not a video file" }); continue; }
      try {
        const h = uploadToDrive(f, (x) => upd({ pct: Math.round(x * 100) }));
        upd({ h });
        const [{ link }, frame] = await Promise.all([h.done, frameFromFile(f)]);
        let thumbnailUrl = "";
        if (frame.image) { const fd = new FormData(); fd.append("file", frame.image); thumbnailUrl = (await uploadImageAction(fd).catch(() => ({} as { url?: string }))).url || ""; }
        upd({ state: "ok", pct: 100 });
        onUploaded({ link, title: titleFromFile(f.name), vertical: frame.vertical, thumbnailUrl });
      } catch (e) { upd({ state: "err", msg: (e as Error).message }); }
    }
  }

  if (!ready) return <p className="m-0 rounded-xl bg-[#FFF4DB] px-3 py-2 text-xs text-[#7C4A03]">To upload video files here, connect Google Drive in <a href="/admin/settings" className="font-semibold text-[#7C4A03]">Settings</a> first.</p>;

  return (
    <div className="flex flex-col gap-2">
      <input ref={input} type="file" accept="video/*" multiple={multiple} hidden onChange={(e) => { const fs = Array.from(e.target.files || []).slice(0, 50); if (fs.length) run(fs); e.target.value = ""; }} />
      <button type="button" onClick={() => input.current?.click()} disabled={busy && !multiple} className={`btn ${compact ? "btn-soft" : "btn-dark"} min-h-11 self-start px-4 text-sm disabled:opacity-50`}><Icon name="upload" size={16} />{multiple ? "Choose video files" : busy ? "Uploading…" : "Upload video file"}</button>
      {jobs.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {jobs.map((j, i) => (
            <li key={i} className="flex flex-col gap-1 rounded-lg bg-mist px-2.5 py-2">
              <div className="flex min-w-0 items-center justify-between gap-2 text-xs">
                <span className="truncate font-semibold text-ink">{j.name}</span>
                <span className={`shrink-0 font-semibold ${j.state === "err" ? "text-pink-d" : j.state === "ok" ? "text-[#047857]" : "text-body"}`}>{j.state === "up" ? `${j.pct}%` : j.state === "ok" ? "Uploaded" : "Failed"}</span>
              </div>
              {j.state === "up" && <div className="flex items-center gap-2"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-violet transition-[width]" style={{ width: `${j.pct}%` }} /></div><button type="button" onClick={() => j.h?.cancel()} className="text-[11px] font-semibold text-muted hover:text-pink-d">Cancel</button></div>}
              {j.msg && <span className="text-xs text-pink-d">{j.msg}</span>}
            </li>
          ))}
        </ul>
      )}
      {busy && <span className="text-xs text-muted">Keep this page open until uploads finish.</span>}
    </div>
  );
}
