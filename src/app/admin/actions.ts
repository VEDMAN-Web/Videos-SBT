"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sanitizeHtml from "sanitize-html";
import { createSession, destroySession, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { Lead, Post, Section, Setting, Video } from "@/lib/models";
import { DEFAULT_ORDER, DEFAULT_POSTS, DEFAULT_SECTIONS, DEFAULT_SETTINGS, DEFAULT_VIDEOS } from "@/lib/defaults";
import { createStreamUpload, streamThumb, uploadImage } from "@/lib/bunny";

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
export async function startVideoUpload(title: string) {
  await requireAdmin();
  return createStreamUpload(title);
}
export async function saveVideo(id: string | null, data: Record<string, any>) {
  await requireAdmin(); await db();
  const doc: Record<string, any> = { ...data, slug: slugify(data.slug || data.title) };
  if (doc.bunnyVideoId && !doc.thumbnailUrl) doc.thumbnailUrl = streamThumb(doc.bunnyVideoId);
  const saved = id ? await Video.findByIdAndUpdate(id, doc, { new: true }) : await Video.create({ ...doc, order: (await Video.countDocuments()) + 1 });
  live();
  return JSON.parse(JSON.stringify(saved));
}
export async function deleteVideo(id: string) { await requireAdmin(); await db(); await Video.findByIdAndDelete(id); live(); return { ok: true }; }
export async function reorderVideos(ids: string[]) { await requireAdmin(); await db(); await Promise.all(ids.map((id, order) => Video.updateOne({ _id: id }, { order }))); live(); return { ok: true }; }

// ---------- images ----------
export async function uploadImageAction(form: FormData) {
  await requireAdmin();
  const f = form.get("file") as File | null;
  if (!f || !f.type.startsWith("image/") || f.size > 8 * 1024 * 1024) throw new Error("Pick an image under 8 MB");
  const ext = f.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  return uploadImage(`images/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`, Buffer.from(await f.arrayBuffer()), f.type);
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
export async function updateLead(id: string, data: { status?: string; notes?: string }) {
  await requireAdmin(); await db();
  const lead = await Lead.findById(id);
  if (!lead) return { ok: false };
  if (data.status && data.status !== lead.status) lead.events.push({ at: new Date(), text: `Status changed to ${data.status}` });
  Object.assign(lead, data);
  await lead.save();
  return { ok: true };
}
