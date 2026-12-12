"use client";
import { useRef } from "react";
import Icon from "@/components/Icon";
import { Switch } from "./ui";
import { uploadImageAction } from "@/app/admin/actions";

const human = (k: string) => k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).replace(/\bCta\b/, "button").replace(/\bSeo\b/, "SEO");
const isImg = (k: string) => /image$/i.test(k) || (/url$/i.test(k) && !/video/i.test(k));
const blankLike = (v: unknown): unknown => (typeof v === "string" ? "" : typeof v === "number" ? 0 : typeof v === "boolean" ? false : Array.isArray(v) ? v.map(blankLike) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blankLike(x)])) : v);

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
        if (typeof v === "number") return <div key={k} className="flex flex-col gap-1.5"><label htmlFor={id} className="label">{human(k)}</label><input id={id} type="number" value={v} onChange={(e) => set(k, Number(e.target.value))} className="field" /></div>;
        if (typeof v === "string") return (
          <div key={k} className="flex flex-col gap-1.5"><label htmlFor={id} className="label">{human(k)}</label>
            {isImg(k) ? <ImageInput id={id} value={v} onChange={(x) => set(k, x)} /> : v.length > 70 || /intro|sub|text|note|quote|^a$/.test(k) ? <textarea id={id} value={v} onChange={(e) => set(k, e.target.value)} className="field" rows={3} /> : <input id={id} value={v} onChange={(e) => set(k, e.target.value)} className="field" />}
          </div>
        );
        if (Array.isArray(v)) return (
          <fieldset key={k} className="m-0 flex flex-col gap-2 rounded-2xl border border-[#EFE9F8] bg-white/60 p-3">
            <legend className="label px-1">{human(k)} <span className="font-normal text-muted">({v.length})</span></legend>
            {v.map((item, i) => (
              <div key={i} className="flex items-start gap-2 rounded-xl border border-[#EFE9F8] bg-white p-2.5">
                <div className="min-w-0 flex-1">
                  {typeof item === "string" ? <input aria-label={`${human(k)} ${i + 1}`} value={item} onChange={(e) => set(k, v.map((x, j) => (j === i ? e.target.value : x)))} className="field" />
                    : Array.isArray(item) ? <div className="grid grid-cols-2 gap-2">{item.map((cell: string, c: number) => <input key={c} aria-label={`${human(k)} ${i + 1} part ${c + 1}`} value={cell} onChange={(e) => set(k, v.map((x, j) => (j === i ? x.map((y: string, cc: number) => (cc === c ? e.target.value : y)) : x)))} className="field" />)}</div>
                    : <details open={v.length <= 3}><summary className="cursor-pointer text-sm font-semibold">{String(item.title || item.label || item.name || item.q || item.who || `Item ${i + 1}`)}</summary><div className="mt-3"><AutoForm value={item} path={`${id}-${i}`} onChange={(x) => set(k, v.map((y, j) => (j === i ? x : y)))} /></div></details>}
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
