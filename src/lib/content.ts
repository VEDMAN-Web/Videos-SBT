import "server-only";
import { db, hasDb } from "./db";
import { Section, Video, Post, Setting } from "./models";
import { DEFAULT_ORDER, DEFAULT_POSTS, DEFAULT_SECTIONS, DEFAULT_SETTINGS, DEFAULT_VIDEOS, type SectionKey, type Settings } from "./defaults";

export type SectionData = { key: SectionKey; order: number; visible: boolean; content: Record<string, any> };
export type VideoData = { slug: string; title: string; format: "vertical" | "horizontal"; categories: string[]; platformTag?: string; duration?: string; caption?: string; highlight?: string; highlightColor?: string; metrics: string[]; thumbnailUrl?: string; videoUrl?: string; onHome: boolean; order: number; seoTitle?: string; seoDescription?: string; updatedAt?: string };
export type PostData = { slug: string; title: string; excerpt?: string; coverUrl?: string; topic?: string; tags: string[]; html: string; readMinutes: number; publishedAt?: string; featured: boolean; seoTitle?: string; seoDescription?: string; focusKeyword?: string; updatedAt?: string };

const plain = <T,>(x: unknown) => JSON.parse(JSON.stringify(x)) as T;

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (!hasDb()) return fallback;
  try { await db(); return await fn(); } catch (e) { console.error("[content] falling back to defaults:", (e as Error).message); return fallback; }
}

export async function getSettings(): Promise<Settings> {
  return safe(async () => {
    const rows = await Setting.find().lean();
    const out: Record<string, unknown> = { ...DEFAULT_SETTINGS };
    for (const r of rows as any[]) if (!String(r.key).startsWith("_")) out[r.key] = r.value; // "_" keys are private (e.g. Drive login)
    return out as Settings;
  }, DEFAULT_SETTINGS);
}

export async function getSections(includeHidden = false): Promise<SectionData[]> {
  const fallback = DEFAULT_ORDER.map((key, i) => ({ key, order: i, visible: true, content: DEFAULT_SECTIONS[key] }));
  const list = await safe(async () => {
    const rows = plain<SectionData[]>(await Section.find().sort({ order: 1 }).lean());
    if (!rows.length) return fallback;
    // merge defaults so newly added fields always exist
    return rows.filter((r) => r.key in DEFAULT_SECTIONS).map((r) => ({ ...r, content: { ...DEFAULT_SECTIONS[r.key], ...r.content } }));
  }, fallback);
  return includeHidden ? list : list.filter((s) => s.visible);
}

export async function getVideos(opts: { home?: boolean } = {}): Promise<VideoData[]> {
  const fallback = DEFAULT_VIDEOS.map((v) => ({ ...v })) as VideoData[];
  const list = await safe(async () => {
    const rows = plain<VideoData[]>(await Video.find({ published: true }).sort({ order: 1 }).lean());
    return rows;
  }, fallback);
  return opts.home ? list.filter((v) => v.onHome) : list;
}

export async function getVideo(slug: string) {
  return (await getVideos()).find((v) => v.slug === slug) ?? null;
}

export async function getPosts(): Promise<PostData[]> {
  const fallback = DEFAULT_POSTS.map((p) => ({ ...p })) as PostData[];
  return safe(async () => {
    const rows = plain<PostData[]>(await Post.find({ status: "published", publishedAt: { $lte: new Date() } }).sort({ publishedAt: -1 }).lean());
    return rows;
  }, fallback);
}

export async function getPost(slug: string) {
  return (await getPosts()).find((p) => p.slug === slug) ?? null;
}

/** Replace {projects} style tokens with settings values. */
export function fill(text: string, s: Settings) {
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in s ? String((s as any)[k]) : m));
}
export const waLink = (s: Settings) => `https://wa.me/${s.whatsappNumber.replace(/\D/g, "")}${s.whatsappMessage ? `?text=${encodeURIComponent(s.whatsappMessage)}` : ""}`;
