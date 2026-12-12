"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import RichEditor from "./RichEditor";
import { Field, Help, SaveButton, Switch, TopBar } from "./ui";
import { deletePost, savePost, uploadImageAction } from "@/app/admin/actions";

export type P = { _id?: string; slug: string; title: string; excerpt: string; coverUrl: string; topic: string; tags: string[]; html: string; status: "draft" | "published"; publishedAt?: string; featured: boolean; seoTitle: string; seoDescription: string; focusKeyword: string };

function checks(p: P) {
  const kw = p.focusKeyword.trim().toLowerCase();
  const text = p.html.replace(/<[^>]+>/g, " ");
  const words = text.split(/\s+/).filter(Boolean).length;
  const has = (s: string) => Boolean(kw) && s.toLowerCase().includes(kw);
  const st = (p.seoTitle || p.title).length, sd = (p.seoDescription || p.excerpt).length;
  return [
    ["Focus keyword set", Boolean(kw)],
    ["Keyword in the title", has(p.title)],
    ["Keyword in the first paragraph", has((p.html.match(/<p[^>]*>(.*?)<\/p>/i)?.[1] || "").replace(/<[^>]+>/g, ""))],
    ["Keyword in a heading", has((p.html.match(/<h[23][^>]*>.*?<\/h[23]>/gi) || []).join(" "))],
    [`SEO title length ${st}/60`, st >= 30 && st <= 60],
    [`Description length ${sd}/155`, sd >= 110 && sd <= 160],
    [`${words} words (aim for 900+)`, words >= 900],
    ["Has at least 2 sub-headings", (p.html.match(/<h2/gi) || []).length >= 2],
    ["Links to another page", /<a\s/i.test(p.html)],
    ["Every image has a description", !/<img(?![^>]*alt="[^"]+")[^>]*>/i.test(p.html)],
    ["Cover image added", Boolean(p.coverUrl)],
  ] as [string, boolean][];
}

export default function PostEditor({ initial, topics, site }: { initial: P; topics: string[]; site: string }) {
  const router = useRouter();
  const [p, setP] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [err, setErr] = useState("");
  const coverRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof P>(k: K, v: P[K]) => { setP((x) => ({ ...x, [k]: v })); setState("idle"); };
  const list = checks(p), score = list.filter(([, ok]) => ok).length;
  const slug = p.slug || p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  async function save(status?: P["status"]) {
    if (!p.title.trim()) { setErr("Add a title first."); return; }
    setErr(""); setState("saving");
    try {
      const saved = await savePost(p._id || null, { ...p, status: status || p.status });
      setP({ ...p, ...saved, publishedAt: saved.publishedAt?.slice(0, 16) }); setState("saved");
      if (!p._id) router.replace(`/admin/blog/${saved._id}`);
    } catch { setState("error"); }
  }

  return (
    <>
      <TopBar title={p._id ? "Edit post" : "New post"} crumb={<><a href="/admin/blog" className="text-muted no-underline hover:text-ink">Blog</a> / {p.title || "Untitled"}</>}>
        {p.status === "published" && p._id && <a href={`/blog/${slug}`} target="_blank" className="btn btn-soft min-h-11 px-4 text-sm"><Icon name="eye" size={16} />View</a>}
        {p.status === "draft" ? <><SaveButton state={state} onClick={() => save("draft")} label="Save draft" /><button type="button" onClick={() => save("published")} className="btn btn-grad min-h-11 px-[18px] text-sm">Publish</button></>
          : <SaveButton state={state} onClick={() => save()} label="Update post" />}
      </TopBar>
      {err && <p role="alert" className="mb-3 rounded-xl bg-[#FFE1EF] px-3.5 py-2.5 text-sm text-pink-d">{err}</p>}
      <div className="flex flex-wrap items-start gap-[18px]">
        <section className="flex min-w-0 flex-[999_1_560px] flex-col gap-4">
          <div className="card flex flex-col gap-4 p-5">
            <Field label="Title" id="p-title" help="The big heading of the post. Make it clear and specific, and try to include your focus keyword."><input id="p-title" value={p.title} onChange={(e) => set("title", e.target.value)} className="field font-display text-xl font-bold" placeholder="A clear, specific title" /></Field>
            <Field label="Short summary" id="p-ex" help="One or two sentences shown on the Blog page under the post title." hint="Shown on the blog list"><textarea id="p-ex" rows={2} value={p.excerpt} onChange={(e) => set("excerpt", e.target.value)} className="field" /></Field>
          </div>
          <RichEditor html={p.html} onChange={(h) => set("html", h)} />
        </section>
        <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-[18px]">
          <section className="card flex flex-col gap-3.5 p-5">
            <h2 className="m-0 flex items-center gap-2 font-display font-extrabold text-lg tracking-[-0.02em]">Publishing <Help title="Publishing" side="left">Save draft keeps the post hidden. Publish puts it live. In the editor, use H2 for main headings, the Image button to add pictures and Link to add links.</Help></h2>
            <Field label="Status" id="p-status" help="Draft is hidden from the site. Published is live (or goes live on the publish date)."><select id="p-status" value={p.status} onChange={(e) => set("status", e.target.value as P["status"])} className="field"><option value="draft">Draft (hidden)</option><option value="published">Published</option></select></Field>
            <Field label="Publish date" id="p-date" help="Leave empty to publish now. Pick a future date and time to schedule the post." hint="Pick a future date to schedule it"><input id="p-date" type="datetime-local" value={p.publishedAt || ""} onChange={(e) => set("publishedAt", e.target.value)} className="field" /></Field>
            <Field label="Topic" id="p-topic" help="The filter button this post appears under on the Blog page."><select id="p-topic" value={p.topic} onChange={(e) => set("topic", e.target.value)} className="field">{topics.map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Tags" id="p-tags" help="A few extra words about the post, separated by commas. Used for search and grouping." hint="Separate with commas"><input id="p-tags" value={p.tags.join(", ")} onChange={(e) => set("tags", e.target.value.split(",").map((t) => t.trim()).filter(Boolean))} className="field" /></Field>
            <div className="flex items-center justify-between"><span className="text-sm font-semibold">Feature at the top of the blog</span><Switch on={p.featured} onChange={(v) => set("featured", v)} label="Feature this post" /></div>
          </section>
          <section className="card flex flex-col gap-3 p-5">
            <h2 className="m-0 flex items-center gap-2 font-display font-extrabold text-lg tracking-[-0.02em]">Cover image <Help title="Cover image" side="left">The picture shown on the Blog page and when the post is shared. Use a wide JPG or PNG (16:10), under 8 MB.</Help></h2>
            <div className="aspect-video overflow-hidden rounded-xl bg-mist">{p.coverUrl && <img src={p.coverUrl} alt="" className="h-full w-full object-cover" />}</div>
            <input ref={coverRef} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const fd = new FormData(); fd.append("file", f); const r = await uploadImageAction(fd); if (r.url) set("coverUrl", r.url); else setErr(r.error || "Upload failed"); }} />
            <button type="button" onClick={() => coverRef.current?.click()} className="btn btn-soft min-h-11 text-sm"><Icon name="upload" size={16} />Upload cover</button>
          </section>
          <section className="card flex flex-col gap-3.5 p-5">
            <div className="flex items-center justify-between"><h2 className="m-0 flex items-center gap-2 font-display font-extrabold text-lg tracking-[-0.02em]">SEO <Help title="SEO checklist" side="left">Helps the post show up on Google. Fill the focus keyword, then work down the list until most items are green. The preview shows how the post will look in Google.</Help></h2><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${score >= 9 ? "bg-[#DCF8EA] text-[#065F46]" : score >= 6 ? "bg-[#FFF4DB] text-[#7C4A03]" : "bg-[#FFE1EF] text-pink-d"}`}>{score}/{list.length}</span></div>
            <Field label="Focus keyword" id="p-kw" help="The phrase people type into Google that this post should rank for, e.g. video hooks. The checklist below tells you where to use it." hint="The search phrase this post should rank for"><input id="p-kw" value={p.focusKeyword} onChange={(e) => set("focusKeyword", e.target.value)} className="field" /></Field>
            <Field label="SEO title" id="p-st" help="The blue title Google shows in search results. Aim for 50-60 characters." hint="Leave empty to use the post title"><input id="p-st" value={p.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} className="field" /></Field>
            <Field label="SEO description" id="p-sd" help="The grey text under the title in Google. Aim for 140-155 characters." hint="Leave empty to use the summary"><textarea id="p-sd" rows={3} value={p.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} className="field" /></Field>
            <Field label="Page address" id="p-slug" help="The end of the post web address, e.g. /blog/video-hooks. Small letters and dashes only. Don't change it after publishing."><input id="p-slug" value={p.slug} onChange={(e) => set("slug", e.target.value)} className="field" placeholder={slug} /></Field>
            <div className="rounded-xl border border-[#EFE9F8] bg-white p-3" aria-label="Google preview">
              <span className="block truncate text-xs text-[#4d5156]">{site.replace(/^https?:\/\//, "")} › blog › {slug}</span>
              <span className="block truncate text-[17px] text-[#1a0dab]">{p.seoTitle || p.title || "Post title"}</span>
              <span className="line-clamp-2 text-[13px] text-[#4d5156]">{p.seoDescription || p.excerpt || "Your description shows here."}</span>
            </div>
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
              {list.map(([t, ok]) => <li key={t} className="flex items-center gap-2 text-[13px]"><span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${ok ? "bg-[#10B981] text-white" : "bg-[#F1EFF6] text-faint"}`}><Icon name={ok ? "check" : "x"} size={12} stroke={3} /></span><span className={ok ? "text-ink" : "text-body"}>{t}</span></li>)}
            </ul>
          </section>
          {p._id && <button type="button" onClick={() => confirm("Delete this post for good?") && deletePost(p._id!)} className="flex min-h-10 items-center gap-2 self-start rounded-xl px-3 text-sm font-semibold text-pink-d hover:bg-[#FFE1EF]"><Icon name="trash" size={16} />Delete post</button>}
        </aside>
      </div>
    </>
  );
}
