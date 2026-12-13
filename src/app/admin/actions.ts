"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sanitizeHtml from "sanitize-html";
import { createSession, destroySession, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { Lead, Post, Section, Setting, Video } from "@/lib/models";
import { DEFAULT_ORDER, DEFAULT_POSTS, DEFAULT_SECTIONS, DEFAULT_SETTINGS, DEFAULT_VIDEOS } from "@/lib/defaults";
import { parseVideoLink } from "@/lib/media";
import { saveImage, saveImageFromUrl } from "@/lib/storage";
import { disconnect as driveDisconnect, ensureLeadsSheet } from "@/lib/drive";

// ---------- auth ----------
const tries = new Map<string, number[]>();
export async function login(_: unknown, form: FormData) {
  const now = Date.now(), list = (tries.get("admin") || []).filter((t) => now - t < 15 * 60_000);
  if (list.length >= 8) return { error: "Too many attempts. Try again in 15 minutes." };
  const ok = Boolean(process.env.ADMIN_PASSWORD_HASH) && (await bcrypt.compare(String(form.get("password") || ""), process.env.ADMIN_PASSWORD_HASH!));
  if (!ok) { list.push(now); tries.set("admin", list); return { error: "Wrong password." }; }
  tries.delete("admin");
  await createSession();
  redirect("/admin");
}
export async function logout() { await destroySession(); redirect("/admin/login"); }

const live = () => { revalidatePath("/", "layout"); };

// ---------- seed ----------
export async function ensureSeed() {
  await requireAdmin(); await db();
  if (!(await Section.countDocuments())) await Section.insertMany(DEFAULT_ORDER.map((key, order) => ({ key, order, visible: true, content: DEFAULT_SECTIONS[key] })));
  if (!(await Video.countDocuments())) await Video.insertMany(DEFAULT_VIDEOS);
  if (!(await Post.countDocuments())) await Post.insertMany(DEFAULT_POSTS.map((p) => ({ ...p, status: "published", publishedAt: new Date(p.publishedAt) })));
  if (!(await Setting.countDocuments())) await Setting.insertMany(Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({ key, value })));
}

// ---------- sections ----------
export async function saveSections(rows: { key: string; visible: boolean; content: Record<string, unknown> }[]) {
  await requireAdmin(); await db();
  await Promise.all(rows.map((r, order) => Section.updateOne({ key: r.key }, { $set: { order, visible: r.visible, content: r.content } }, { upsert: true })));
  live();
  return { ok: true };
}

// ---------- settings ----------
export async function saveSettings(values: Record<string, unknown>) {
  await requireAdmin(); await db();
  const allowed = Object.keys(DEFAULT_SETTINGS);
  await Promise.all(Object.entries(values).filter(([k]) => allowed.includes(k)).map(([key, value]) => Setting.updateOne({ key }, { $set: { value } }, { upsert: true })));
  live();
  return { ok: true };
}

// ---------- videos ----------
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || `video-${Date.now()}`;
async function vimeoThumb(url: string) {
  try {
    const r = await fetch(`https://vimeo.com/api/oembed.json?width=1280&url=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(6000) });
    return r.ok ? String(((await r.json()) as { thumbnail_url?: string }).thumbnail_url || "") : "";
  } catch { return ""; }
}
async function oembed(url: string, provider: string): Promise<{ title?: string; thumbnail_url?: string }> {
  const api = provider === "youtube" ? "https://www.youtube.com/oembed?format=json&url=" : provider === "vimeo" ? "https://vimeo.com/api/oembed.json?width=1280&url=" : "";
  if (!api) return {};
  try { const r = await fetch(api + encodeURIComponent(url), { signal: AbortSignal.timeout(6000) }); return r.ok ? await r.json() : {}; } catch { return {}; }
}

export async function disconnectDrive() { await requireAdmin(); await driveDisconnect(); return { ok: true }; }

/** Thumbnail choices for a video link: several frames for YouTube, the cover for Vimeo and Drive. */
export async function videoCovers(url: string): Promise<string[]> {
  await requireAdmin();
  const m = parseVideoLink(url);
  if (!m) return [];
  if (m.provider === "youtube") {
    const names = ["maxresdefault", "hqdefault", "hq1", "hq2", "hq3"];
    const ok = await Promise.all(names.map(async (n) => {
      const u = `https://i.ytimg.com/vi/${m.id}/${n}.jpg`;
      try { const r = await fetch(u, { method: "HEAD", signal: AbortSignal.timeout(5000) }); return r.ok ? u : ""; } catch { return ""; }
    }));
    return ok.filter(Boolean);
  }
  if (m.provider === "vimeo") { const t = await vimeoThumb(url); return t ? [t] : []; }
  return m.thumb ? [m.thumb] : [];
}

export type BulkItem = { url: string; title?: string; format?: string; categories?: string[]; thumbnailUrl?: string; onHome?: boolean; platformTag?: string; duration?: string; caption?: string };

/** Add many videos at once (pasted links or a CSV). Each can carry its own title, shape, categories and thumbnail. */
export async function bulkAddVideos(items: BulkItem[], opts: { format: "vertical" | "horizontal" | "auto"; categories: string[]; onHome: boolean }): Promise<{ added: any[]; failed: { url: string; reason: string }[]; warnings: string[] }> {
  await requireAdmin(); await db();
  const cats = ((((await Setting.findOne({ key: "categories" }).lean()) as any)?.value as { id: string; label: string }[] | undefined) ?? DEFAULT_SETTINGS.categories);
  const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
  const catId = (x: string) => cats.find((c) => norm(c.id) === norm(x) || norm(c.label) === norm(x))?.id;
  const added: any[] = [], failed: { url: string; reason: string }[] = [], warnings: string[] = [];
  const seen = new Set<string>();
  let order = await Video.countDocuments();
  for (const it of items.slice(0, 50)) {
    const url = String(it.url || "").trim();
    if (!url || seen.has(url)) continue;
    seen.add(url);
    if (/PASTE-/i.test(url)) { failed.push({ url, reason: "This is the example row. Put your real video link in it." }); continue; }
    const m = parseVideoLink(url);
    if (!m) { failed.push({ url, reason: "Link not recognised. Use a YouTube, Vimeo or Google Drive link." }); continue; }
    const meta = it.title ? {} : await oembed(url, m.provider);
    const title = String(it.title || meta.title || `New video ${order + 1}`).trim().slice(0, 120);
    let slug = slugify(title);
    if (await Video.exists({ slug })) slug = `${slug}-${Date.now().toString(36)}`;
    const f = String(it.format || "").toLowerCase();
    const format = f.startsWith("v") || f.includes("9:16") ? "vertical" : f.startsWith("h") || f.includes("16:9") ? "horizontal" : opts.format === "auto" ? (/\/shorts\//.test(url) ? "vertical" : "horizontal") : opts.format;
    let categories = opts.categories;
    if (it.categories?.length) {
      categories = [];
      for (const c of it.categories) { const id = catId(c); if (id) { if (!categories.includes(id)) categories.push(id); } else warnings.push(`"${title}": category "${c}" doesn't exist, skipped it.`); }
    }
    let thumbnailUrl = "";
    const t = String(it.thumbnailUrl || "").trim();
    if (t.startsWith("/media/")) thumbnailUrl = t;
    else if (t) { try { thumbnailUrl = await saveImageFromUrl(t); } catch (e) { warnings.push(`"${title}": thumbnail not used (${(e as Error).message}). Using the video's own cover.`); } }
    if (!thumbnailUrl) thumbnailUrl = m.thumb || meta.thumbnail_url || (m.provider === "vimeo" ? await vimeoThumb(url) : "");
    const doc = await Video.create({
      title, slug, format, videoUrl: url, thumbnailUrl, categories, metrics: [], published: true, order: ++order,
      onHome: typeof it.onHome === "boolean" ? it.onHome : opts.onHome,
      platformTag: String(it.platformTag || "").slice(0, 30), duration: String(it.duration || "").slice(0, 10), caption: String(it.caption || "").slice(0, 80),
    });
    added.push(JSON.parse(JSON.stringify(doc)));
  }
  live();
  return { added, failed, warnings };
}

/** Save the category list. Videos lose any category that was deleted. */
export async function saveCategories(list: { id: string; label: string }[]) {
  await requireAdmin(); await db();
  const clean: { id: string; label: string }[] = [];
  for (const c of list) {
    const label = String(c.label || "").trim().slice(0, 40);
    if (!label) continue;
    let id = c.id || slugify(label).slice(0, 30);
    while (clean.some((x) => x.id === id)) id = `${id}-2`;
    clean.push({ id, label });
  }
  const before = (((await Setting.findOne({ key: "categories" }).lean()) as any)?.value as { id: string }[] | undefined) ?? DEFAULT_SETTINGS.categories;
  const removed = before.map((c) => c.id).filter((id) => !clean.some((c) => c.id === id));
  await Setting.updateOne({ key: "categories" }, { $set: { value: clean } }, { upsert: true });
  if (removed.length) await Video.updateMany({}, { $pull: { categories: { $in: removed } } });
  live();
  return clean;
}

export async function saveVideo(id: string | null, data: Record<string, any>): Promise<{ video?: any; error?: string }> {
  await requireAdmin(); await db();
  const doc: Record<string, any> = { ...data, slug: slugify(data.slug || data.title), videoUrl: String(data.videoUrl || "").trim() };
  if (doc.videoUrl) {
    const m = parseVideoLink(doc.videoUrl);
    if (!m) return { error: "That video link isn't supported. Paste a YouTube, Vimeo or Google Drive link." };
    if (!doc.thumbnailUrl) doc.thumbnailUrl = m.thumb || (m.provider === "vimeo" ? await vimeoThumb(doc.videoUrl) : "");
  }
  if ((await Video.countDocuments({ slug: doc.slug, _id: { $ne: id } })) > 0) doc.slug = `${doc.slug}-${Date.now().toString(36)}`;
  const saved = id ? await Video.findByIdAndUpdate(id, doc, { new: true }) : await Video.create({ ...doc, order: (await Video.countDocuments()) + 1 });
  live();
  return { video: JSON.parse(JSON.stringify(saved)) };
}
export async function deleteVideo(id: string) { await requireAdmin(); await db(); await Video.findByIdAndDelete(id); live(); return { ok: true }; }
export async function reorderVideos(ids: string[]) { await requireAdmin(); await db(); await Promise.all(ids.map((id, order) => Video.updateOne({ _id: id }, { order }))); live(); return { ok: true }; }

// ---------- images ----------
export async function uploadImageAction(form: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const f = form.get("file");
  if (!(f instanceof File)) return { error: "Pick an image first" };
  try { return { url: await saveImage(f) }; } catch (e) { return { error: (e as Error).message }; }
}

// ---------- posts ----------
const clean = (html: string) => sanitizeHtml(html, {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "h2", "h3", "iframe"]),
  allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt"], iframe: ["src", "allow", "allowfullscreen", "title"] },
  allowedIframeHostnames: ["iframe.mediadelivery.net", "www.youtube.com", "player.vimeo.com"],
});
export async function savePost(id: string | null, data: Record<string, any>) {
  await requireAdmin(); await db();
  const words = String(data.html || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  const doc: Record<string, any> = { ...data, slug: slugify(data.slug || data.title), html: clean(String(data.html || "")), readMinutes: Math.max(1, Math.round(words / 220)), publishedAt: data.publishedAt ? new Date(data.publishedAt) : data.status === "published" ? new Date() : undefined };
  if (doc.featured) await Post.updateMany({ _id: { $ne: id } }, { featured: false });
  const saved = id ? await Post.findByIdAndUpdate(id, doc, { new: true }) : await Post.create(doc);
  live();
  return JSON.parse(JSON.stringify(saved));
}
export async function deletePost(id: string) { await requireAdmin(); await db(); await Post.findByIdAndDelete(id); live(); redirect("/admin/blog"); }

// ---------- leads ----------
export async function deleteLead(id: string) { await requireAdmin(); await db(); await Lead.findByIdAndDelete(id); return { ok: true }; }
export async function updateLead(id: string, data: { status?: string; notes?: string }) {
  await requireAdmin(); await db();
  const lead = await Lead.findById(id);
  if (!lead) return { ok: false };
  if (data.status && data.status !== lead.status) lead.events.push({ at: new Date(), text: `Status changed to ${data.status}` });
  Object.assign(lead, data);
  await lead.save();
  return { ok: true };
}

// ---------- leads Google Sheet ----------
export async function createLeadsSheet() {
  await requireAdmin();
  await db();
  await ensureLeadsSheet();
  revalidatePath("/admin");
}
