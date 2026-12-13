/** Browser side: send a video to Google Drive through our server, 8 MB at a time, with progress. */
const CHUNK = 8 * 1024 * 1024; // must be a multiple of 256 KB

export type UploadHandle = { cancel: () => void; done: Promise<{ link: string }> };

export function uploadToDrive(file: File, onProgress: (fraction: number) => void): UploadHandle {
  let stopped = false;
  const done = (async () => {
    const s = await fetch("/admin/drive/start", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: file.name, size: file.size, type: file.type }) });
    const sj = (await s.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!s.ok || !sj.url) throw new Error(sj.error || "Could not start the upload");
    let pos = 0, id = "", tries = 0;
    while (!id) {
      if (stopped) throw new Error("Upload cancelled");
      const end = Math.min(pos + CHUNK, file.size);
      const r = await fetch("/admin/drive/chunk", { method: "PUT", headers: { "x-upload-url": sj.url, "x-content-range": `bytes ${pos}-${end - 1}/${file.size}` }, body: file.slice(pos, end) }).catch(() => null);
      const j = r ? ((await r.json().catch(() => ({}))) as { done?: boolean; next?: number; id?: string; error?: string }) : { error: "Network problem" };
      if (!r || !r.ok) { if (++tries > 4) throw new Error(j.error || "Upload failed"); await new Promise((ok) => setTimeout(ok, 1500 * tries)); continue; }
      tries = 0;
      if (j.done && j.id) id = j.id; else pos = j.next ?? end;
      onProgress(id ? 1 : pos / file.size);
    }
    const f = await fetch("/admin/drive/finish", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
    const fj = (await f.json().catch(() => ({}))) as { link?: string; error?: string };
    if (!f.ok || !fj.link) throw new Error(fj.error || "Could not share the video");
    return { link: fj.link };
  })();
  return { cancel: () => { stopped = true; }, done };
}

/** Grab a picture from a local video file (about 1 second in) for the thumbnail, and tell if it's vertical. */
export function frameFromFile(file: File, at = 1): Promise<{ image: File | null; vertical: boolean | null }> {
  return new Promise((done) => {
    let vertical: boolean | null = null;
    const resolve = (image: File | null) => done({ image, vertical });
    const v = document.createElement("video");
    const url = URL.createObjectURL(file);
    const end = (f: File | null) => { URL.revokeObjectURL(url); resolve(f); };
    v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = url;
    v.onerror = () => end(null);
    v.onloadedmetadata = () => { vertical = v.videoHeight > v.videoWidth; v.currentTime = Math.min(at, (v.duration || 2) / 3); };
    v.onseeked = () => {
      const scale = Math.min(1, 1920 / Math.max(v.videoWidth, v.videoHeight));
      const c = document.createElement("canvas"); c.width = Math.round(v.videoWidth * scale); c.height = Math.round(v.videoHeight * scale);
      if (!c.width) return end(null);
      c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
      c.toBlob((b) => end(b ? new File([b], "frame.jpg", { type: "image/jpeg" }) : null), "image/jpeg", 0.9);
    };
    setTimeout(() => end(null), 20000);
  });
}

export const titleFromFile = (name: string) => name.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
