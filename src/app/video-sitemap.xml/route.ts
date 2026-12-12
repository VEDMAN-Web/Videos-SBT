import { getVideos } from "@/lib/content";
import { SITE } from "@/lib/seo";
import { parseVideoLink } from "@/lib/media";

export const revalidate = 3600;
const esc = (s = "") => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const secs = (d = "") => { const [m, s] = d.split(":").map(Number); return Number.isFinite(m) && Number.isFinite(s) ? m * 60 + s : undefined; };

export async function GET() {
  const u = SITE();
  const items = (await getVideos()).filter((v) => parseVideoLink(v.videoUrl) && v.thumbnailUrl).map((v) => {
    const player = parseVideoLink(v.videoUrl)!.embed.replace(/[?&]autoplay=1/, "");
    const thumb = v.thumbnailUrl?.startsWith("http") ? v.thumbnailUrl : `${u}${v.thumbnailUrl}`;
    const dur = secs(v.duration);
    return `<url><loc>${u}/work/${v.slug}</loc><video:video><video:thumbnail_loc>${esc(thumb)}</video:thumbnail_loc><video:title>${esc(v.title)}</video:title><video:description>${esc(v.seoDescription || v.title)}</video:description><video:player_loc>${esc(player)}</video:player_loc>${dur ? `<video:duration>${dur}</video:duration>` : ""}</video:video></url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">${items.join("")}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
}
