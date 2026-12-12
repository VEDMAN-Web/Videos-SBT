"use client";
import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { Chip, STATUS_TONE, TopBar } from "./ui";
import { deleteLead, updateLead } from "@/app/admin/actions";

type L = { _id: string; name: string; email?: string; whatsapp?: string; need?: string; footageLink?: string; source?: string; status: string; notes: string; events: { at: string; text: string }[]; createdAt: string };
const STATUSES = ["New", "Contacted", "Booked", "Won", "Lost"];
const when = (d: string) => new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export default function LeadsInbox({ initial }: { initial: L[] }) {
  const [leads, setLeads] = useState(initial);
  const [filter, setFilter] = useState("All");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(initial[0]?._id ?? null);
  const [saved, setSaved] = useState("");
  const shown = useMemo(() => leads.filter((l) => (filter === "All" || l.status === filter) && (!q || `${l.name} ${l.email} ${l.need}`.toLowerCase().includes(q.toLowerCase()))), [leads, filter, q]);
  const open = leads.find((l) => l._id === openId);
  const count = (s: string) => (s === "All" ? leads.length : leads.filter((l) => l.status === s).length);

  async function change(l: L, data: { status?: string; notes?: string }) {
    const next = { ...l, ...data, events: data.status && data.status !== l.status ? [...l.events, { at: new Date().toISOString(), text: `Status changed to ${data.status}` }] : l.events };
    setLeads((all) => all.map((x) => (x._id === l._id ? next : x)));
    await updateLead(l._id, data);
    setSaved("Saved"); setTimeout(() => setSaved(""), 1500);
  }
  const wa = (n?: string) => (n ? `https://wa.me/${n.replace(/\D/g, "")}` : "");

  return (
    <>
      <TopBar title="Leads" crumb="Leads" sub="Everyone who sent the free edit form or a message from the site." help={<>Every free-edit form ends up here. Click a name to see the details.<br /><b>Status</b>: move the lead along: New, Contacted, Booked, then Won or Lost.<br /><b>Notes</b>: write what was said; it saves when you click outside the box.<br /><b>WhatsApp/Email</b> buttons open a chat with the lead.<br /><b>Delete lead</b> removes spam or test entries for good.<br /><b>Export CSV</b> downloads every lead for Excel or Google Sheets.</>}>
        <a href="/admin/leads.csv" className="btn btn-soft min-h-11 px-4 text-sm"><Icon name="download" size={16} />Export CSV</a>
      </TopBar>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="Filter by status" className="flex gap-2 overflow-x-auto pb-1">
          {["All", ...STATUSES].map((s) => <button key={s} type="button" role="tab" aria-selected={filter === s} onClick={() => setFilter(s)} className={`min-h-10 shrink-0 rounded-full border px-3.5 text-sm font-semibold ${filter === s ? "border-ink bg-ink text-white" : "border-line-2 bg-white text-body"}`}>{s} <span className="opacity-60">{count(s)}</span></button>)}
        </div>
        <label className="relative ml-auto w-full min-[700px]:w-[260px]"><span className="sr-only">Search leads</span><span className="absolute left-3 top-1/2 -translate-y-1/2 text-faint"><Icon name="search" size={16} /></span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" className="field pl-9" /></label>
      </div>
      <div className="flex flex-wrap items-start gap-[18px]">
        <ul className="card m-0 flex min-w-0 flex-[1_1_380px] list-none flex-col gap-1 p-2">
          {shown.length === 0 && <li className="p-6 text-center text-muted">No leads match.</li>}
          {shown.map((l) => (
            <li key={l._id}>
              <button type="button" onClick={() => setOpenId(l._id)} aria-current={openId === l._id} className={`flex w-full items-center gap-3 rounded-xl p-3 text-left ${openId === l._id ? "bg-[#F5F0FF]" : "hover:bg-mist"}`}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#EDE4FF,#FFE1EF)] font-display font-bold text-violet-d">{(l.name || "?").slice(0, 1).toUpperCase()}</span>
                <span className="flex min-w-0 flex-1 flex-col"><strong className="truncate text-sm">{l.name}</strong><span className="truncate text-xs text-muted">{l.need || l.source}</span></span>
                <span className="flex flex-col items-end gap-1"><Chip tone={STATUS_TONE[l.status]}>{l.status}</Chip><span suppressHydrationWarning className="whitespace-nowrap text-[11px] text-faint">{when(l.createdAt)}</span></span>
              </button>
            </li>
          ))}
        </ul>
        {open && (
          <section className="card flex min-w-0 flex-[999_1_420px] flex-col gap-4 p-5" aria-label={`Lead ${open.name}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h2 className="m-0 font-display font-extrabold text-2xl tracking-[-0.02em]">{open.name}</h2><span suppressHydrationWarning className="text-sm text-muted">{open.source} · {when(open.createdAt)}</span></div>
              <div className="flex items-center gap-2">{saved && <span role="status" className="text-sm font-semibold text-green">{saved}</span>}
                <label className="sr-only" htmlFor="lead-status">Status</label>
                <select id="lead-status" value={open.status} onChange={(e) => change(open, { status: e.target.value })} className="field w-auto">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {open.whatsapp && <a href={wa(open.whatsapp)} target="_blank" rel="noopener" className="btn btn-mint min-h-11 px-4 text-sm"><Icon name="wa" size={16} />WhatsApp</a>}
              {open.email && <a href={`mailto:${open.email}`} className="btn btn-soft min-h-11 px-4 text-sm"><Icon name="mail" size={16} />Email</a>}
              {open.footageLink && <a href={open.footageLink} target="_blank" rel="noopener noreferrer" className="btn btn-soft min-h-11 px-4 text-sm"><Icon name="ext" size={16} />Open footage</a>}
            </div>
            <dl className="m-0 grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-3 rounded-2xl bg-mist p-4 text-sm min-[560px]:grid-cols-[140px_minmax(0,1fr)]">
              {([["Email", open.email], ["WhatsApp", open.whatsapp], ["Needs", open.need], ["Footage link", open.footageLink]] as const).map(([k, v]) => <div key={k} className="contents"><dt className="font-semibold text-muted">{k}</dt><dd className="m-0 [overflow-wrap:anywhere]">{v || "-"}</dd></div>)}
            </dl>
            <div className="flex flex-col gap-1.5"><label htmlFor="lead-notes" className="label">Notes</label><textarea id="lead-notes" rows={4} defaultValue={open.notes} key={open._id} onBlur={(e) => e.target.value !== open.notes && change(open, { notes: e.target.value })} className="field" placeholder="What did they say? What's next?" /><span className="text-xs text-muted">Saves when you click outside the box.</span></div>
            <button type="button" onClick={async () => { if (!confirm(`Delete the lead from ${open.name}? This cannot be undone.`)) return; await deleteLead(open._id); const rest = leads.filter((x) => x._id !== open._id); setLeads(rest); setOpenId(rest[0]?._id ?? null); }} className="flex min-h-10 items-center gap-2 self-start rounded-xl px-3 text-sm font-semibold text-pink-d hover:bg-[#FFE1EF]"><Icon name="trash" size={16} />Delete lead</button>
            {open.events.length > 0 && <div><h3 className="m-0 mb-2 text-sm font-bold">History</h3><ol className="m-0 flex list-none flex-col gap-1.5 p-0">{open.events.slice().reverse().map((e, i) => <li key={i} className="flex gap-3 text-[13px]"><span suppressHydrationWarning className="w-[110px] shrink-0 text-faint">{when(e.at)}</span><span>{e.text}</span></li>)}</ol></div>}
          </section>
        )}
      </div>
    </>
  );
}
