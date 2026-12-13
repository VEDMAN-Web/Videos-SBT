"use client";
import { useRef } from "react";
import Icon from "@/components/Icon";
import { Switch } from "./ui";
import Help from "./Help";
import { uploadImageAction } from "@/app/admin/actions";

const human = (k: string) => k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).replace(/\bCta\b/, "button").replace(/\bSeo\b/, "SEO");
const isImg = (k: string) => /image$/i.test(k) || (/url$/i.test(k) && !/video/i.test(k));
const blankLike = (v: unknown): unknown => (typeof v === "string" ? "" : typeof v === "number" ? 0 : typeof v === "boolean" ? false : Array.isArray(v) ? v.map(blankLike) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blankLike(x)])) : v);

const FIELD_HELP: Record<string, string> = {
  adStart: "Ad visitors only: first part of the big headline. Shown instead of the normal headline to people who come from Meta ads (links with utm_source=meta or a Facebook click ID).",
  adStopWord: "Ad visitors only: the one word in the animated pink box, like STOPS on the normal headline. Leave empty for no box.",
  adMiddle: "Ad visitors only: the words between the pink box and the highlighted end.",
  adBeforePrice: "Ad visitors only: small word(s) at the start of the second line, before the highlighted price, e.g. at.",
  adHighlight: "Ad visitors only: the highlighted end of the headline, e.g. the price.",
  adSub: "Ad visitors only: the line under the headline.",
  callCta: "Not shown any more. Booking calls was removed to keep two buttons: free edit form and WhatsApp.",
  pairs: "Each pair shows the raw clip and the edited clip side by side. A pair only shows on the site when both Before and After have a video link or a picture. If no pair is complete, the whole section hides.",
  shape: "Type horizontal (16:9, YouTube) or vertical (9:16, Reels and TikToks).",
  beforeVideoUrl: "Link to the raw clip: YouTube, Vimeo or Google Drive. Leave empty to use a picture instead.",
  afterVideoUrl: "Link to the edited clip: YouTube, Vimeo or Google Drive. Leave empty to use a picture instead.",
  beforeImage: "Picture of the raw, unedited clip. Must be a different picture from After.",
  afterImage: "Picture of the edited clip. The caption below is shown on top of it.",
  afterResult: "Optional real result, e.g. 410K views. Leave empty if you don't have a real number.",
  caption: "Optional title above this pair, e.g. Podcast clip for a fitness coach.",
  name: "Client name. First name and last initial is fine, e.g. Sarah K. Leave empty to show only the role.",
  role: "Their job title or type of client, e.g. Founder or Brand client.",
  company: "Optional company name.",
  country: "Optional, e.g. USA.",
  project: "What you made for them, e.g. AI video ads for Meta.",
  stars: "Star rating from 1 to 5.",
  source: "Where the review was left: Upwork, Fiverr, Google or Direct. Shown as a Verified on ... badge.",
  sourceLink: "Optional link to the review, so visitors can check it.",
  photoImage: "Optional photo of the client. If empty, the logo is used, then their initials.",
  logoImage: "Optional company logo, used when there is no photo.",
  otherPlans: "The smaller plans in the Other ways to work with us drop-down.",
  plans: "The two main monthly plans. Turn on Featured for the one to highlight. Every plan button opens the free-edit form, and the lead shows which plan they clicked.",
};

function ImageInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-2">
      {value && <img src={value} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" />}
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className="field" />
      <input ref={ref} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const fd = new FormData(); fd.append("file", f); const r = await uploadImageAction(fd); if (r.url) onChange(r.url); else alert(r.error || "Upload failed"); }} />
      <button type="button" onClick={() => ref.current?.click()} className="btn btn-soft min-h-[42px] shrink-0 rounded-[11px] px-3 text-sm"><Icon name="upload" size={15} />Upload</button>
    </div>
  );
}

const move = <T,>(a: T[], i: number, d: number) => { const b = a.slice(); const j = i + d; if (j < 0 || j >= b.length) return b; [b[i], b[j]] = [b[j], b[i]]; return b; };

export default function AutoForm({ value, onChange, path = "f" }: { value: Record<string, any>; onChange: (v: Record<string, any>) => void; path?: string }) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="flex flex-col gap-3.5">
      {Object.entries(value).map(([k, v]) => {
        const id = `${path}-${k}`;
        if (typeof v === "boolean") return <div key={k} className="flex items-center justify-between rounded-xl bg-mist px-3 py-1"><span className="text-sm font-semibold">{human(k)}</span><Switch on={v} onChange={(x) => set(k, x)} label={human(k)} /></div>;
        if (typeof v === "number") return <div key={k} className="flex flex-col gap-1.5"><label htmlFor={id} className="label flex items-center gap-1.5">{human(k)}{FIELD_HELP[k] && <Help title={human(k)}>{FIELD_HELP[k]}</Help>}</label><input id={id} type="number" value={v} onChange={(e) => set(k, Number(e.target.value))} className="field" /></div>;
        if (typeof v === "string") return (
          <div key={k} className="flex flex-col gap-1.5"><label htmlFor={id} className="label flex items-center gap-1.5">{human(k)}{FIELD_HELP[k] && <Help title={human(k)}>{FIELD_HELP[k]}</Help>}</label>
            {isImg(k) ? <ImageInput id={id} value={v} onChange={(x) => set(k, x)} /> : v.length > 70 || /intro|sub|text|note|quote|^a$/.test(k) ? <textarea id={id} value={v} onChange={(e) => set(k, e.target.value)} className="field" rows={3} /> : <input id={id} value={v} onChange={(e) => set(k, e.target.value)} className="field" />}
          </div>
        );
        if (Array.isArray(v)) return (
          <fieldset key={k} className="m-0 flex flex-col gap-2 rounded-2xl border border-[#EFE9F8] bg-white/60 p-3">
            <legend className="label flex items-center gap-1.5 px-1">{human(k)} <span className="font-normal text-muted">({v.length})</span>{FIELD_HELP[k] && <Help title={human(k)}>{FIELD_HELP[k]}</Help>}</legend>
            {v.map((item, i) => (
              <div key={i} className="flex items-start gap-2 rounded-xl border border-[#EFE9F8] bg-white p-2.5">
                <div className="min-w-0 flex-1">
                  {typeof item === "string" ? <input aria-label={`${human(k)} ${i + 1}`} value={item} onChange={(e) => set(k, v.map((x, j) => (j === i ? e.target.value : x)))} className="field" />
                    : Array.isArray(item) ? <div className="grid grid-cols-2 gap-2">{item.map((cell: string, c: number) => <input key={c} aria-label={`${human(k)} ${i + 1} part ${c + 1}`} value={cell} onChange={(e) => set(k, v.map((x, j) => (j === i ? x.map((y: string, cc: number) => (cc === c ? e.target.value : y)) : x)))} className="field" />)}</div>
                    : <details open={v.length <= 3}><summary className="cursor-pointer text-sm font-semibold">{String(item.title || item.label || item.name || item.role || item.caption || item.q || item.who || `Item ${i + 1}`)}</summary><div className="mt-3"><AutoForm value={item} path={`${id}-${i}`} onChange={(x) => set(k, v.map((y, j) => (j === i ? x : y)))} /></div></details>}
                </div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" aria-label="Move up" onClick={() => set(k, move(v, i, -1))} disabled={i === 0} className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-2 bg-white disabled:opacity-35"><Icon name="chevU" size={15} stroke={2.4} /></button>
                  <button type="button" aria-label="Move down" onClick={() => set(k, move(v, i, 1))} disabled={i === v.length - 1} className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-2 bg-white disabled:opacity-35"><Icon name="chevD" size={15} stroke={2.4} /></button>
                  <button type="button" aria-label="Remove" onClick={() => set(k, v.filter((_, j) => j !== i))} className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-2 bg-white text-pink-d"><Icon name="trash" size={15} /></button>
                </div>
              </div>
            ))}
            <button type="button" onClick={() => set(k, [...v, v.length ? blankLike(v[0]) : ""])} className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-dashed border-[#C9BDF0] font-semibold text-violet-d"><Icon name="plus" size={16} />Add</button>
          </fieldset>
        );
        if (v && typeof v === "object") return <fieldset key={k} className="m-0 rounded-2xl border border-[#EFE9F8] p-3"><legend className="label px-1">{human(k)}</legend><AutoForm value={v} path={id} onChange={(x) => set(k, x)} /></fieldset>;
        return null;
      })}
    </div>
  );
}
