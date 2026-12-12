export type Media = { provider: "youtube" | "vimeo" | "drive" | "file"; id: string; embed: string; thumb: string };

/** Turn a pasted YouTube, Vimeo, Google Drive or direct .mp4 link into an embed URL and a thumbnail. */
export function parseVideoLink(raw?: string | null): Media | null {
  if (!raw) return null;
  let u: URL;
  try { u = new URL(raw.trim()); } catch { return null; }
  const host = u.hostname.replace(/^www\.|^m\./, "");
  const parts = u.pathname.split("/").filter(Boolean);

  if (host === "youtu.be" || host.endsWith("youtube.com") || host === "youtube-nocookie.com") {
    const id = host === "youtu.be" ? parts[0] : u.searchParams.get("v") || (["shorts", "embed", "live", "v"].includes(parts[0]) ? parts[1] : "");
    if (!id || !/^[\w-]{6,20}$/.test(id)) return null;
    return { provider: "youtube", id, embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&modestbranding=1`, thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` };
  }
  if (host.endsWith("vimeo.com")) {
    const nums = parts.filter((p) => /^\d+$/.test(p));
    const id = nums[0];
    if (!id) return null;
    const after = parts[parts.indexOf(id) + 1];
    const hash = u.searchParams.get("h") || (after && /^[a-f0-9]{6,}$/i.test(after) ? after : "");
    return { provider: "vimeo", id, embed: `https://player.vimeo.com/video/${id}?autoplay=1&playsinline=1${hash ? `&h=${hash}` : ""}`, thumb: "" };
  }
  if (host === "drive.google.com" || host === "docs.google.com") {
    const id = parts[0] === "file" && parts[1] === "d" ? parts[2] : u.searchParams.get("id") || "";
    if (!id || !/^[\w-]{10,}$/.test(id)) return null;
    return { provider: "drive", id, embed: `https://drive.google.com/file/d/${id}/preview`, thumb: `https://drive.google.com/thumbnail?id=${id}&sz=w1280` };
  }
  if (/\.(mp4|webm|mov|m4v)$/i.test(u.pathname) && u.protocol === "https:") return { provider: "file", id: u.href, embed: u.href, thumb: "" };
  return null;
}
