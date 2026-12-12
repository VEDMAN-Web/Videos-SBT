import "server-only";
import crypto from "crypto";

const lib = () => process.env.BUNNY_STREAM_LIBRARY_ID || "";
const key = () => process.env.BUNNY_STREAM_API_KEY || "";

/** Create an empty video in Bunny Stream and return what the browser needs for a direct TUS upload. */
export async function createStreamUpload(title: string) {
  const res = await fetch(`https://video.bunnycdn.com/library/${lib()}/videos`, {
    method: "POST", headers: { AccessKey: key(), "Content-Type": "application/json", accept: "application/json" }, body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error(`Bunny create failed: ${res.status}`);
  const { guid } = (await res.json()) as { guid: string };
  const expires = Math.floor(Date.now() / 1000) + 60 * 60 * 6;
  const signature = crypto.createHash("sha256").update(lib() + key() + expires + guid).digest("hex");
  return { videoId: guid, libraryId: lib(), expires, signature, endpoint: "https://video.bunnycdn.com/tusupload" };
}

export const streamThumb = (videoId: string) => (process.env.BUNNY_STREAM_CDN_HOST ? `https://${process.env.BUNNY_STREAM_CDN_HOST}/${videoId}/thumbnail.jpg` : "");
export const streamEmbed = (videoId: string) => `https://iframe.mediadelivery.net/embed/${process.env.BUNNY_STREAM_LIBRARY_ID}/${videoId}?autoplay=true&preload=true&responsive=true`;

/** Upload an image buffer to Bunny Storage and return its public CDN URL. */
export async function uploadImage(path: string, body: Buffer, contentType: string) {
  const zone = process.env.BUNNY_STORAGE_ZONE, region = process.env.BUNNY_STORAGE_REGION;
  const host = region ? `${region}.storage.bunnycdn.com` : "storage.bunnycdn.com";
  const res = await fetch(`https://${host}/${zone}/${path}`, { method: "PUT", headers: { AccessKey: process.env.BUNNY_STORAGE_PASSWORD || "", "Content-Type": contentType }, body: new Uint8Array(body) });
  if (!res.ok) throw new Error(`Bunny storage upload failed: ${res.status}`);
  return `${process.env.BUNNY_STORAGE_CDN_URL?.replace(/\/$/, "")}/${path}`;
}
