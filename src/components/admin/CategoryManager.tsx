"use client";
import { useState } from "react";
import Icon from "@/components/Icon";
import { SaveButton } from "./ui";
import Help from "./Help";
import { saveCategories } from "@/app/admin/actions";

type Cat = { id: string; label: string };

export default function CategoryManager({ cats, counts, onSaved, onClose }: { cats: Cat[]; counts: Record<string, number>; onSaved: (c: Cat[]) => void; onClose: () => void }) {
  const [rows, setRows] = useState<Cat[]>(cats);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [newLabel, setNewLabel] = useState("");
  const change = (next: Cat[]) => { setRows(next); setState("idle"); };
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= rows.length) return; const b = rows.slice(); [b[i], b[j]] = [b[j], b[i]]; change(b); };
  function add() { const label = newLabel.trim(); if (!label) return; change([...rows, { id: "", label }]); setNewLabel(""); }
  function remove(c: Cat) {
    const n = counts[c.id] || 0;
    if (n && !confirm(`"${c.label}" is used by ${n} video${n === 1 ? "" : "s"}. Delete it anyway? The videos stay, they just lose this category.`)) return;
    change(rows.filter((x) => x !== c));
  }
  async function save() {
    setState("saving");
    try { const saved = await saveCategories(rows); setRows(saved); onSaved(saved); setState("saved"); } catch { setState("error"); }
  }
  return (
    <section className="card mb-5 flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-[1_1_240px]">
          <h2 className="m-0 flex items-center gap-2 font-display text-xl font-extrabold tracking-[-0.02em]">Categories <Help title="How categories work">Categories are the filter buttons on the Gallery page (like &quot;Video ads&quot;). Add, rename, reorder or delete them here, then press Save. The Gallery and the admin update straight away. Deleting a category never deletes videos.</Help></h2>
          <p className="m-0 mt-1 text-sm text-body">These show as filter buttons on the Gallery page, in this order.</p>
        </div>
        <div className="flex shrink-0 gap-2"><SaveButton state={state} onClick={save} label="Save categories" /><button type="button" onClick={onClose} aria-label="Close categories" className="flex h-11 w-11 items-center justify-center rounded-full border border-line-2 bg-white"><Icon name="x" size={18} stroke={2.2} /></button></div>
      </div>
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {rows.map((c, i) => (
          <li key={c.id || `new-${i}`} className="flex items-center gap-2 rounded-xl border border-[#EFE9F8] bg-white p-2">
            <input aria-label={`Category ${i + 1} name`} value={c.label} onChange={(e) => change(rows.map((x) => (x === c ? { ...x, label: e.target.value } : x)))} className="field min-w-0 flex-1" />
            <span className="hidden w-[80px] shrink-0 text-right text-xs text-muted min-[560px]:block">{counts[c.id] || 0} video{(counts[c.id] || 0) === 1 ? "" : "s"}</span>
            <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-line-2 bg-white disabled:opacity-35"><Icon name="chevU" size={16} stroke={2.4} /></button>
            <button type="button" aria-label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-line-2 bg-white disabled:opacity-35"><Icon name="chevD" size={16} stroke={2.4} /></button>
            <button type="button" aria-label={`Delete ${c.label}`} onClick={() => remove(c)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-line-2 bg-white text-pink-d"><Icon name="trash" size={16} /></button>
          </li>
        ))}
      </ol>
      <form onSubmit={(e) => { e.preventDefault(); add(); }} className="flex flex-wrap gap-2">
        <label htmlFor="new-cat" className="sr-only">New category name</label>
        <input id="new-cat" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="New category, e.g. Product launches" className="field min-w-0 flex-[1_1_240px]" />
        <button type="submit" className="btn btn-soft min-h-[42px] px-4 text-sm"><Icon name="plus" size={16} />Add category</button>
      </form>
      {state !== "saved" && rows !== cats && <p className="m-0 text-xs text-muted">Press &quot;Save categories&quot; to put changes live.</p>}
    </section>
  );
}
