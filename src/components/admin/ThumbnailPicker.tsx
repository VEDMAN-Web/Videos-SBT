"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { Help } from "./ui";
import { uploadImageAction, videoCovers } from "@/app/admin/actions";
import { parseVideoLink } from "@/lib/media";

/** Pick a video's thumbnail: a frame offered by the link, a frame grabbed from a video file, or an uploaded picture. */
export default function ThumbnailPicker({ videoUrl, format, value, onChange }: { videoUrl?: string; format: "vertical" | "horizontal"; value?: string; onChange: (url: string) => void }) {
  const [covers, setCovers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [src, setSrc] = useState<string | null>(null); // video being scrubbed
  const [cross, setCross] = useState(false);
  const [dur, setDur] = useState(0);
  const [t, setT] = useState(0);
  const vid = useRef<HTMLVideoElement>(null);
  const imgIn = useRef<HTMLInputElement>(null);
  const vidIn = useRef<HTMLInputElement>(null);
  const media = parseVideoLink(videoUrl);

  // load the link's own frames whenever the link changes
  useEffect(() => {
    setCovers([]);
    if (!media || media.provider === "file") return;
    let stop = false;
    setLoading(true);
    const id = setTimeout(() => videoCovers(videoUrl!).then((c) => { if (!stop) setCovers(c); }).catch(() => {}).finally(() => !stop && setLoading(false)), 400);
    return () => { stop = true; clearTimeout(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoUrl]);

  useEffect(() => () => { if (src?.startsWith("blob:")) URL.revokeObjectURL(src); }, [src]);

  async function upload(file: File) {
    setBusy(true); setMsg("");
    const fd = new FormData(); fd.append("file", file);
    const r = await uploadImageAction(fd).catch(() => ({ error: "Upload failed. Try again." } as { url?: string; error?: string }));
    setBusy(false);
    if (r.url) { onChange(r.url); setSrc(null); setMsg("Thumbnail set. Press Save video to keep it."); } else setMsg(r.error || "Upload failed");
  }

  function openFile(f: File) {
    setMsg(""); setCross(false); setT(0); setDur(0);
    setSrc(URL.createObjectURL(f));
  }

  function grab() {
    const v = vid.current;
    if (!v || !v.videoWidth) return;
    const scale = Math.min(1, 1920 / Math.max(v.videoWidth, v.videoHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(v.videoWidth * scale); c.height = Math.round(v.videoHeight * scale);
    c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
    try {
      c.toBlob((b) => { if (b) upload(new File([b], "frame.jpg", { type: "image/jpeg" })); else setMsg("Could not read that frame. Try another moment."); }, "image/jpeg", 0.9);
    } catch { setMsg("This video's host blocks frame grabs. Pick the file from your computer instead, or upload a picture."); }
  }

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const box = format === "vertical" ? "mx-auto aspect-[9/16] w-[150px]" : "aspect-video w-full";

  return (
    <section className="card flex flex-col gap-3 p-5">
      <h2 className="m-0 flex items-center gap-2 font-display text-lg font-extrabold tracking-[-0.02em]">Thumbnail <Help title="Thumbnail" side="left">The picture people see before they press play. Three ways to set it:<br /><b>1. Pick from the video:</b> click one of the frames we found from the link.<br /><b>2. Grab a frame:</b> choose the video file on your computer, slide to the best moment, press &quot;Use this frame&quot;. Only the picture is uploaded.<br /><b>3. Upload a picture:</b> your own JPG or PNG, under 8 MB.<br />Then press <b>Save video</b>.</Help></h2>
      <div className={`relative overflow-hidden rounded-xl bg-mist ${box}`}>
        {value ? <img src={value} alt="Current thumbnail" className="h-full w-full object-cover" /> : <span className="absolute inset-0 flex items-center justify-center px-3 text-center text-xs text-muted">{media ? "The video's own cover will be used" : "No thumbnail yet"}</span>}
      </div>
      {value && <button type="button" onClick={() => onChange("")} className="self-start text-xs font-semibold text-pink-d hover:underline">Remove and use the video&apos;s own cover</button>}

      {media && media.provider !== "file" && (
        <div className="flex flex-col gap-2">
          <span className="label">1. Pick from the video</span>
          {loading ? <span className="text-xs text-muted">Finding frames…</span> : covers.length ? (
            <div className="grid grid-cols-3 gap-2">
              {covers.map((c) => (
                <button key={c} type="button" onClick={() => { onChange(c); setMsg("Thumbnail set. Press Save video to keep it."); }} aria-label="Use this frame" aria-pressed={value === c}
                  className={`relative aspect-video overflow-hidden rounded-lg border-2 ${value === c ? "border-violet" : "border-transparent hover:border-[#D9CEF5]"}`}>
                  <img src={c} alt="" className="h-full w-full object-cover" loading="lazy" />
                  {value === c && <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-violet text-white"><Icon name="check" size={12} stroke={3} /></span>}
                </button>
              ))}
            </div>
          ) : <span className="text-xs text-muted">No frames found for this link. Use 2 or 3 below.</span>}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <span className="label">{media && media.provider !== "file" ? "2. " : "1. "}Grab a frame</span>
        <input ref={vidIn} type="file" accept="video/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) openFile(f); e.target.value = ""; }} />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => vidIn.current?.click()} className="btn btn-soft min-h-11 px-4 text-sm"><Icon name="film" size={16} />Choose video file</button>
          {media?.provider === "file" && <button type="button" onClick={() => { setMsg(""); setCross(true); setSrc(media.embed); }} className="btn btn-soft min-h-11 px-4 text-sm">Use the linked file</button>}
        </div>
        {src && (
          <div className="flex flex-col gap-2 rounded-xl bg-mist p-2.5">
            <video ref={vid} src={src} crossOrigin={cross ? "anonymous" : undefined} muted playsInline preload="auto"
              onLoadedMetadata={(e) => { const d = e.currentTarget.duration || 0; setDur(d); const start = Math.min(1, d / 3); e.currentTarget.currentTime = start; setT(start); }}
              onError={() => setMsg("This browser can't open that video. Export it as MP4, or upload a picture instead.")}
              className={`max-h-[320px] w-full rounded-lg bg-black object-contain`} />
            <label className="sr-only" htmlFor="frame-time">Frame time</label>
            <input id="frame-time" type="range" min={0} max={dur || 0} step={0.04} value={t} disabled={!dur}
              onChange={(e) => { const x = Number(e.target.value); setT(x); if (vid.current) vid.current.currentTime = x; }} className="w-full accent-[#7C5CFF]" />
            <div className="flex items-center justify-between gap-2 text-xs text-muted">
              <span>{fmt(t)} / {fmt(dur)}</span>
              <span className="flex gap-1">
                <button type="button" aria-label="Back one frame" onClick={() => { const x = Math.max(0, t - 0.04); setT(x); if (vid.current) vid.current.currentTime = x; }} className="h-9 w-9 rounded-full border border-line-2 bg-white">‹</button>
                <button type="button" aria-label="Forward one frame" onClick={() => { const x = Math.min(dur, t + 0.04); setT(x); if (vid.current) vid.current.currentTime = x; }} className="h-9 w-9 rounded-full border border-line-2 bg-white">›</button>
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={grab} disabled={busy || !dur} className="btn btn-dark min-h-11 px-4 text-sm disabled:opacity-50"><Icon name="check" size={16} />{busy ? "Saving…" : "Use this frame"}</button>
              <button type="button" onClick={() => setSrc(null)} className="btn btn-soft min-h-11 px-4 text-sm">Cancel</button>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <span className="label">{media && media.provider !== "file" ? "3. " : "2. "}Upload a picture</span>
        <input ref={imgIn} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
        <button type="button" onClick={() => imgIn.current?.click()} disabled={busy} className="btn btn-soft min-h-11 self-start px-4 text-sm"><Icon name="upload" size={16} />{busy ? "Uploading…" : "Upload thumbnail"}</button>
        <span className="text-xs text-muted">JPG or PNG under 8 MB. {format === "vertical" ? "Best size 1080×1920." : "Best size 1280×720 or larger."}</span>
      </div>
      {msg && <p role="status" className="m-0 rounded-lg bg-[#F5F0FF] px-3 py-2 text-sm text-violet-d">{msg}</p>}
    </section>
  );
}
