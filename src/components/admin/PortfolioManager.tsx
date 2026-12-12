"use client";
import { useRef, useState } from "react";
import Icon from "@/components/Icon";
import AutoForm from "./AutoForm";
import { Chip, Field, Help, SaveButton, Switch, TopBar } from "./ui";
import BulkAdd from "./BulkAdd";
import CategoryManager from "./CategoryManager";
import { deleteVideo, reorderVideos, saveVideo, uploadImageAction } from "@/app/admin/actions";
import { parseVideoLink } from "@/lib/media";

type V = { _id?: string; slug: string; title: string; format: "vertical" | "horizontal"; categories: string[]; platformTag?: string; duration?: string; caption?: string; highlight?: string; highlightColor?: string; metrics: string[]; thumbnailUrl?: string; videoUrl?: string; onHome: boolean; published?: boolean; seoTitle?: string; seoDescription?: string };
const blank = (): V => ({ slug: "", title: "", format: "vertical", categories: [], platformTag: "", duration: "", caption: "", highlight: "", highlightColor: "#FDE047", metrics: ["", "", ""], thumbnailUrl: "", videoUrl: "", onHome: true, published: true, seoTitle: "", seoDescription: "" });

export default function PortfolioManager({ initial, categories }: { initial: V[]; categories: { id: string; label: string }[] }) {
  const [list, setList] = useState(initial);
  const [cats, setCats] = useState(categories);
  const [panel, setPanel] = useState<null | "bulk" | "cats">(null);
  const counts = Object.fromEntries(cats.map((c) => [c.id, list.filter((v) => v.categories.includes(c.id)).length]));
  const [filter, setFilter] = useState("all");
  const [edit, setEdit] = useState<V | null>(null);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [msg, setMsg] = useState("");
  const thumbRef = useRef<HTMLInputElement>(null);

  const shown = list.filter((v) => filter === "all" || (filter === "vertical" || filter === "horizontal" ? v.format === filter : v.categories.includes(filter)));
  const set = <K extends keyof V>(k: K, val: V[K]) => edit && setEdit({ ...edit, [k]: val });

  async function save() {
    if (!edit?.title.trim()) { setMsg("Give the video a title first."); return; }
    if (edit.videoUrl && !parseVideoLink(edit.videoUrl)) { setMsg("That link isn't supported. Paste a YouTube, Vimeo or Google Drive link."); return; }
    setState("saving"); setMsg("");
    try {
      const r = await saveVideo(edit._id || null, { ...edit, metrics: edit.metrics.filter(Boolean) });
      if (!r.video) { setMsg(r.error || "Could not save"); setState("error"); return; }
      const saved = r.video;
      setList((l) => (edit._id ? l.map((x) => (x._id === edit._id ? saved : x)) : [...l, saved]));
      setEdit(null); setState("saved");
    } catch { setState("error"); }
  }
  async function remove(v: V) {
    if (!v._id || !confirm(`Delete "${v.title}"? This removes it from the site.`)) return;
    await deleteVideo(v._id); setList((l) => l.filter((x) => x._id !== v._id)); setEdit(null);
  }
  async function move(i: number, d: number) {
    const j = i + d; if (j < 0 || j >= list.length) return;
    const b = list.slice(); [b[i], b[j]] = [b[j], b[i]]; setList(b);
    await reorderVideos(b.map((x) => x._id!).filter(Boolean));
  }
  async function toggleHome(v: V) {
    const r = await saveVideo(v._id!, { ...v, onHome: !v.onHome });
    if (r.video) setList((l) => l.map((x) => (x._id === v._id ? r.video : x)));
  }

  const tabs = [["all", "All"], ["vertical", "Vertical"], ["horizontal", "Horizontal"], ...cats.map((c) => [c.id, c.label])];
  return (
    <>
      <TopBar title="Portfolio videos" crumb="Portfolio" sub={`${list.length} videos · ${list.filter((v) => v.onHome).length} on the home page`}
        help={<>Every video on the site lives here.<br /><b>Add video</b>: add one video with a YouTube, Vimeo or Google Drive link.<br /><b>Bulk add</b>: paste many links at once.<br /><b>Categories</b>: the filter buttons on the Gallery page.<br />The green switch on a card puts that video on the home page. Use the arrows (with &quot;All&quot; selected) to change the order.</>}>
        {edit ? <><button type="button" onClick={() => setEdit(null)} className="btn btn-soft min-h-11 px-4 text-sm">Cancel</button><SaveButton state={state} onClick={save} label="Save video" /></>
          : <>
            <button type="button" onClick={() => setPanel(panel === "cats" ? null : "cats")} aria-pressed={panel === "cats"} className="btn btn-soft min-h-11 px-4 text-sm"><Icon name="layers" size={16} />Categories</button>
            <button type="button" onClick={() => setPanel(panel === "bulk" ? null : "bulk")} aria-pressed={panel === "bulk"} className="btn btn-soft min-h-11 px-4 text-sm"><Icon name="plus" size={16} />Bulk add</button>
            <button type="button" onClick={() => { setEdit(blank()); setPanel(null); setState("idle"); setMsg(""); }} className="btn btn-dark min-h-11 px-[18px] text-sm"><Icon name="upload" size={16} />Add video</button>
          </>}
      </TopBar>

      {edit ? (
        <div className="flex flex-wrap items-start gap-[18px]">
          <section className="card flex min-w-0 flex-[999_1_480px] flex-col gap-4 p-5">
            <h2 className="m-0 font-display font-extrabold text-xl tracking-[-0.02em]">{edit._id ? "Edit video" : "New video"}</h2>
            <Field label="Title" id="v-title" help="The name shown under the video on the site, e.g. &quot;Skincare launch ad&quot;. Keep it short."><input id="v-title" value={edit.title} onChange={(e) => set("title", e.target.value)} className="field" placeholder="e.g. Skincare UGC ad" /></Field>
            <div className="grid gap-3.5 min-[560px]:grid-cols-2">
              <Field label="Shape" id="v-format" help="Vertical (9:16) is for Reels, TikTok and Shorts. Horizontal (16:9) is for YouTube, demos and tours. It decides which row the video appears in."><select id="v-format" value={edit.format} onChange={(e) => set("format", e.target.value as V["format"])} className="field"><option value="vertical">Vertical (9:16 reel)</option><option value="horizontal">Horizontal (16:9)</option></select></Field>
              <Field label="Platform tag" id="v-plat" help="The small white label in the top-left corner of the thumbnail, e.g. Meta ad, TikTok, YouTube." hint="Shown on the card, e.g. TikTok ad"><input id="v-plat" value={edit.platformTag || ""} onChange={(e) => set("platformTag", e.target.value)} className="field" /></Field>
              <Field label="Length" id="v-dur" help="The video length shown on the thumbnail, written like 0:32 or 12:48." hint="e.g. 0:32"><input id="v-dur" value={edit.duration || ""} onChange={(e) => set("duration", e.target.value)} className="field" /></Field>
              <Field label="Highlight word on thumbnail" id="v-hl" help="Vertical cards show a caption at the bottom. The highlight is the last few words with a coloured background, e.g. caption &quot;okay, this serum is&quot; + highlight &quot;unreal&quot;."><input id="v-hl" value={edit.highlight || ""} onChange={(e) => set("highlight", e.target.value)} className="field" /></Field>
            </div>
            <Field label="Caption" id="v-cap" help="Text written over the bottom of vertical thumbnails. Leave empty for no text."><textarea id="v-cap" rows={2} value={edit.caption || ""} onChange={(e) => set("caption", e.target.value)} className="field" /></Field>
            <fieldset className="m-0 flex flex-col gap-2 rounded-2xl border border-[#EFE9F8] p-3"><legend className="label flex items-center gap-1.5 px-1">Categories <Help title="Categories">Tap one or more. They decide which Gallery filter button shows this video. Use the Categories button at the top of this page to add or rename them.</Help></legend>
              <div className="flex flex-wrap gap-2">{cats.map((c) => { const on = edit.categories.includes(c.id); return <button key={c.id} type="button" aria-pressed={on} onClick={() => set("categories", on ? edit.categories.filter((x) => x !== c.id) : [...edit.categories, c.id])} className={`min-h-10 rounded-full border px-3.5 text-sm font-semibold ${on ? "border-violet bg-[#EDE4FF] text-violet-d" : "border-line-2 bg-white text-body"}`}>{c.label}</button>; })}</div>
            </fieldset>
            <fieldset className="m-0 flex flex-col gap-2 rounded-2xl border border-[#EFE9F8] p-3"><legend className="label flex items-center gap-1.5 px-1">Results shown on the card <Help title="Results">The numbers under the video, e.g. 1.2M views, 3.9% CTR. The first one is shown in pink. Only use real numbers from the client or platform.</Help></legend>
              <p className="m-0 text-xs text-muted">Use real numbers only, e.g. "1.2M views", "8.4% CTR".</p>
              <AutoForm value={{ metrics: edit.metrics }} path="v-m" onChange={(x) => set("metrics", x.metrics)} />
            </fieldset>
            <div className="grid gap-3.5 min-[560px]:grid-cols-2">
              <Field label="SEO title" id="v-st" help="The title Google shows for this video's own page. Leave empty to use the video title. Best under 60 characters." hint={`${(edit.seoTitle || "").length}/60`}><input id="v-st" value={edit.seoTitle || ""} onChange={(e) => set("seoTitle", e.target.value)} className="field" /></Field>
              <Field label="Page address" id="v-slug" help="The end of this video's web address, e.g. /work/skincare-launch-ad. Use small letters and dashes only." hint="Leave empty to make it from the title"><input id="v-slug" value={edit.slug} onChange={(e) => set("slug", e.target.value)} className="field" /></Field>
            </div>
            <Field label="SEO description" id="v-sd" help="One or two sentences Google shows under the title in search results. Best 140-155 characters." hint={`${(edit.seoDescription || "").length}/155`}><textarea id="v-sd" rows={2} value={edit.seoDescription || ""} onChange={(e) => set("seoDescription", e.target.value)} className="field" /></Field>
            {edit._id && <button type="button" onClick={() => remove(edit)} className="flex min-h-10 items-center gap-2 self-start rounded-xl px-3 text-sm font-semibold text-pink-d hover:bg-[#FFE1EF]"><Icon name="trash" size={16} />Delete this video</button>}
          </section>
          <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-[18px]">
            <section className="card flex flex-col gap-3 p-5">
              <h2 className="m-0 flex items-center gap-2 font-display font-extrabold text-lg tracking-[-0.02em]">Video link <Help title="Video link" side="left">Upload the video to YouTube (Unlisted is fine), Vimeo or Google Drive first. Then copy its link and paste it here. On Google Drive, click Share and set it to &quot;Anyone with the link&quot;. Visitors play it in our own player.</Help></h2>
              <Field label="Paste a YouTube, Vimeo or Google Drive link" id="v-url" hint="Drive files must be shared as 'Anyone with the link'. YouTube can be unlisted.">
                <input id="v-url" type="url" inputMode="url" value={edit.videoUrl || ""} onChange={(e) => { set("videoUrl", e.target.value); setMsg(""); }} className="field" placeholder="https://youtu.be/..." />
              </Field>
              {(() => { const m = parseVideoLink(edit.videoUrl); return edit.videoUrl ? (m ? <Chip tone="mint">{{ youtube: "YouTube", vimeo: "Vimeo", drive: "Google Drive", file: "Video file" }[m.provider]} link looks good</Chip> : <Chip tone="pink">Link not recognised</Chip>) : <span className="text-xs text-muted">No link yet: the card shows the thumbnail only.</span>; })()}
              {msg && <p role="status" className="m-0 text-sm text-body">{msg}</p>}
            </section>
            <section className="card flex flex-col gap-3 p-5">
              <h2 className="m-0 flex items-center gap-2 font-display font-extrabold text-lg tracking-[-0.02em]">Thumbnail <Help title="Thumbnail" side="left">The picture people see before they press play. Leave it empty and we use the video&apos;s own cover from YouTube, Vimeo or Drive. Upload your own (JPG or PNG, under 8 MB) for a better-looking card.</Help></h2>
              <div className={`overflow-hidden rounded-xl bg-mist ${edit.format === "vertical" ? "mx-auto aspect-[9/16] w-[150px]" : "aspect-video w-full"}`}>{edit.thumbnailUrl && <img src={edit.thumbnailUrl} alt="" className="h-full w-full object-cover" />}</div>
              <input ref={thumbRef} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const fd = new FormData(); fd.append("file", f); const r = await uploadImageAction(fd); if (r.url) set("thumbnailUrl", r.url); else setMsg(r.error || "Upload failed"); }} />
              <button type="button" onClick={() => thumbRef.current?.click()} className="btn btn-soft min-h-11 text-sm"><Icon name="upload" size={16} />Upload thumbnail</button>
              <span className="text-xs text-muted">Leave empty to use the video's own cover (YouTube, Vimeo and Drive).</span>
            </section>
            <section className="card flex flex-col p-3">
              <div className="flex items-center justify-between px-2"><span className="flex items-center gap-1.5 text-sm font-semibold">Show on home page <Help title="Show on home page" side="left">On: the video appears in the carousels on the home page. Off: it only shows in the Gallery.</Help></span><Switch on={edit.onHome} onChange={(v) => set("onHome", v)} label="Show on home page" /></div>
              <div className="flex items-center justify-between px-2"><span className="flex items-center gap-1.5 text-sm font-semibold">Show in gallery <Help title="Show in gallery" side="left">Off hides the video everywhere on the site, without deleting it.</Help></span><Switch on={edit.published !== false} onChange={(v) => set("published", v)} label="Show in gallery" /></div>
            </section>
          </aside>
        </div>
      ) : (
        <>
          {panel === "bulk" && <BulkAdd cats={cats} onClose={() => setPanel(null)} onDone={(added) => setList((l) => [...l, ...added])} />}
          {panel === "cats" && <CategoryManager cats={cats} counts={counts} onClose={() => setPanel(null)} onSaved={(c) => { setCats(c); setList((l) => l.map((v) => ({ ...v, categories: v.categories.filter((id) => c.some((x) => x.id === id)) }))); if (!c.some((x) => x.id === filter) && !["all", "vertical", "horizontal"].includes(filter)) setFilter("all"); }} />}
          <div role="tablist" aria-label="Filter videos" className="mb-4 flex gap-2 overflow-x-auto pb-1">
            {tabs.map(([id, label]) => <button key={id} role="tab" aria-selected={filter === id} type="button" onClick={() => setFilter(id)} className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold ${filter === id ? "border-ink bg-ink text-white" : "border-line-2 bg-white text-body"}`}>{label}</button>)}
          </div>
          {state === "saved" && <p role="status" className="mb-3 rounded-xl bg-[#DCF8EA] px-3.5 py-2.5 text-sm font-medium text-[#065F46]">Saved. The site updates within a minute.</p>}
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3.5 p-0">
            {shown.map((v) => { const i = list.indexOf(v); return (
              <li key={v._id || v.slug} className="card flex flex-col overflow-hidden p-0">
                <div className="relative aspect-video overflow-hidden bg-mist">{v.thumbnailUrl && <img src={v.thumbnailUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />}<span className="absolute left-2.5 top-2.5"><Chip tone={v.format === "vertical" ? "pink" : "sky"}>{v.format === "vertical" ? "9:16" : "16:9"}</Chip></span>{v.duration && <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/65 px-1.5 py-0.5 text-xs font-semibold text-white">{v.duration}</span>}</div>
                <div className="flex flex-1 flex-col gap-2 p-3.5">
                  <strong className="text-[15px] leading-snug">{v.title}</strong>
                  <span className="text-xs text-muted">{v.videoUrl ? "▶ Video linked" : "Thumbnail only"} · {v.metrics.filter(Boolean).join(" · ") || "No results added"}</span>
                  <div className="mt-auto flex items-center gap-1 pt-1">
                    <button type="button" onClick={() => { setEdit({ ...blank(), ...v, metrics: [...v.metrics, "", "", ""].slice(0, Math.max(3, v.metrics.length)) }); setState("idle"); setMsg(""); }} className="btn btn-soft min-h-10 flex-1 rounded-xl text-sm"><Icon name="pen" size={15} />Edit</button>
                    <button type="button" aria-label="Move earlier" disabled={filter !== "all" || i === 0} onClick={() => move(i, -1)} className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-line-2 bg-white disabled:opacity-35"><Icon name="chevL" size={16} stroke={2.4} /></button>
                    <button type="button" aria-label="Move later" disabled={filter !== "all" || i === list.length - 1} onClick={() => move(i, 1)} className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-line-2 bg-white disabled:opacity-35"><Icon name="chevR" size={16} stroke={2.4} /></button>
                    <Switch on={v.onHome} onChange={() => toggleHome(v)} label={`Show ${v.title} on home page`} />
                  </div>
                </div>
              </li>
            ); })}
            {shown.length === 0 && <li className="card p-6 text-center text-muted">No videos here yet.</li>}
          </ul>
          <p className="mt-3 text-xs text-muted">The switch puts a video on the home page carousel. Use the arrows (with &quot;All&quot; selected) to change the order.</p>
        </>
      )}
    </>
  );
}
