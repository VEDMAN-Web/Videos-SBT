"use client";
import { useState } from "react";
import Icon from "@/components/Icon";
import AutoForm from "./AutoForm";
import Help from "./Help";

const SECTION_HELP: Record<string, string> = {
  hero: "The first thing visitors see. Each audience (Brands, Creators, Businesses) has its own headline: start text, the sticker word, middle text and the highlighted end. 'Sub' is the paragraph under the headline.",
  proof: "The four stat cards under the hero and the row of platform names. Words in curly brackets like {projects} are filled from Settings.",
  work: "The video carousels. The videos themselves are managed on the Portfolio page; here you only change the titles and text.",
  beforeAfter: "Raw clip vs edited clip, shown as two cards. Add a pair, then give Before and After each a video link or a picture. The section stays hidden until one pair has both sides.",
  services: "The grid of things you edit. Each item has an icon name, a title and a short description.",
  comparison: "The price comparison table and the dark bar under it. Keep the prices in sync with the Pricing section.",
  pricing: "The free edit card, the two monthly plans, and the smaller Other ways to work with us drop-down. Prices must always be ranges, e.g. $249 to $399.",
  how: "The 4 steps and the dark overnight-handover strip under them.",
  reviews: "Client reviews. Only use real words from real clients. Add the source (Upwork, Google, Direct) so visitors see a Verified badge.",
  faq: "Questions and answers. Use Add to create a new question, the arrows to reorder.",
  cta: "The free edit form at the bottom. 'Needs' are the choices in the drop-down.",
};
import { Chip, SaveButton, Switch, TopBar } from "./ui";
import { saveSections } from "@/app/admin/actions";

type Row = { key: string; visible: boolean; content: Record<string, any> };

export default function SectionsEditor({ initial, labels }: { initial: Row[]; labels: Record<string, string> }) {
  const [rows, setRows] = useState(initial);
  const [sel, setSel] = useState(initial[0]?.key);
  const [dirty, setDirty] = useState(false);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const update = (next: Row[]) => { setRows(next); setDirty(true); setState("idle"); };
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= rows.length) return; const b = rows.slice(); [b[i], b[j]] = [b[j], b[i]]; update(b); };
  const current = rows.find((r) => r.key === sel);
  const preview = (c: Record<string, any>) => [c.heading, c.highlight].filter(Boolean).join(" ") || c.audiences?.[0]?.highlight || c.platformsLabel || "";
  async function save() {
    setState("saving");
    try { await saveSections(rows); setState("saved"); setDirty(false); } catch { setState("error"); }
  }
  return (
    <>
      <TopBar title="Home page sections" crumb="Page sections" sub="Move sections up or down, hide them, or edit their words. Nothing goes live until you save." help={<>The left list is the home page from top to bottom.<br /><b>Arrows</b>: move a section up or down.<br /><b>Green switch</b>: show or hide a section.<br /><b>Click a section name</b> to edit its words on the right.<br />Press <b>Save changes</b> at the top when you are done. Nothing changes on the site until you save.</>}>
        <a href="/" target="_blank" className="btn btn-soft min-h-11 px-4 text-sm"><Icon name="eye" size={16} />Preview</a>
        <SaveButton state={state} onClick={save} />
      </TopBar>
      {dirty && <div role="status" className="mb-3.5 rounded-xl border border-[#FCD88A] bg-[#FFF4DB] px-3.5 py-2.5 text-sm font-medium text-[#7C4A03]">You have unsaved changes. Press Save changes to put them live.</div>}
      <div className="flex flex-wrap items-start gap-[18px]">
        <section className="card min-w-0 flex-[1_1_420px] p-3.5">
          <div className="flex items-center justify-between px-1.5 pb-3 pt-1"><h2 className="m-0 font-display font-extrabold text-lg tracking-[-0.02em]">Order on the page</h2><span className="text-[13px] text-muted">{rows.filter((r) => r.visible).length} of {rows.length} showing</span></div>
          <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
            {rows.map((r, i) => (
              <li key={r.key} className={`flex items-center gap-1.5 rounded-[14px] border py-1 pl-2.5 pr-1 ${sel === r.key ? "border-lav bg-[#F5F0FF]" : "border-[#EFE9F8] bg-white"} ${r.visible ? "" : "opacity-60"}`}>
                <span className="w-6 text-[13px] font-bold text-faint">{String(i + 1).padStart(2, "0")}</span>
                <button type="button" onClick={() => setSel(r.key)} className="flex min-h-10 min-w-0 flex-1 flex-col items-start justify-center text-left">
                  <span className={`text-sm font-semibold ${r.visible ? "" : "line-through"}`}>{labels[r.key] || r.key}</span>
                  <span className="max-w-full truncate text-xs text-muted">{preview(r.content)}</span>
                </button>
                <Switch on={r.visible} label={`${r.visible ? "Hide" : "Show"} ${labels[r.key]}`} onChange={(v) => update(rows.map((x) => (x.key === r.key ? { ...x, visible: v } : x)))} />
                <button type="button" aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0} className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-line-2 bg-white disabled:opacity-35"><Icon name="chevU" size={16} stroke={2.4} /></button>
                <button type="button" aria-label="Move down" onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-line-2 bg-white disabled:opacity-35"><Icon name="chevD" size={16} stroke={2.4} /></button>
              </li>
            ))}
          </ol>
        </section>
        {current && (
          <section className="card flex min-w-0 flex-[999_1_460px] flex-col gap-4 p-5">
            <div className="flex items-start justify-between gap-3"><div><span className="eyebrow">Editing</span><h2 className="m-0 mt-0.5 flex items-center gap-2 font-display font-extrabold text-[22px] tracking-[-0.02em]">{labels[current.key]}<Help title={labels[current.key]}>{SECTION_HELP[current.key] || "Edit the words for this section, then press Save changes at the top."}</Help></h2></div><Chip tone={current.visible ? "mint" : "grey"}>{current.visible ? "Showing" : "Hidden"}</Chip></div>
            <p className="m-0 rounded-xl bg-mist px-3 py-2.5 text-[13px] text-body">Tip: words in <strong>{"{projects}"}</strong>, <strong>{"{rating}"}</strong>, <strong>{"{turnaround}"}</strong> and <strong>{"{coverage}"}</strong> are filled from Settings.</p>
            <AutoForm key={current.key} value={current.content} path={current.key} onChange={(c) => update(rows.map((x) => (x.key === current.key ? { ...x, content: c } : x)))} />
          </section>
        )}
      </div>
    </>
  );
}
