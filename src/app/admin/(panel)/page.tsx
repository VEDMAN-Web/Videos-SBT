import Link from "next/link";
import Icon from "@/components/Icon";
import { Chip, STATUS_TONE, TopBar } from "@/components/admin/ui";
import { db, hasDb } from "@/lib/db";
import { Lead, Post, Video } from "@/lib/models";
import { sheetStatus } from "@/lib/drive";
import { createLeadsSheet } from "@/app/admin/actions";
import Help from "@/components/admin/Help";

const ago = (d: Date) => { const m = Math.round((Date.now() - +new Date(d)) / 60000); return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hrs ago` : `${Math.round(m / 1440)} days ago`; };

export default async function Dashboard() {
  let leads: any[] = [], week = 0, prev = 0, free = 0, booked = 0, videos = 0, posts = 0;
  if (hasDb()) {
    await db();
    const now = Date.now(), d7 = new Date(now - 7 * 864e5), d14 = new Date(now - 14 * 864e5);
    [leads, week, prev, free, booked, videos, posts] = await Promise.all([
      Lead.find().sort({ createdAt: -1 }).limit(6).lean(), Lead.countDocuments({ createdAt: { $gte: d7 } }), Lead.countDocuments({ createdAt: { $gte: d14, $lt: d7 } }),
      Lead.countDocuments({ createdAt: { $gte: d7 }, source: "Free edit form" }), Lead.countDocuments({ status: "Booked" }), Video.countDocuments(), Post.countDocuments({ status: "published" }),
    ]);
  }
  const sheet = hasDb() ? await sheetStatus().catch(() => ({ on: false, url: "", canCreate: false })) : { on: false, url: "", canCreate: false };
  const delta = prev ? `${week >= prev ? "▲" : "▼"} ${Math.round(Math.abs(week - prev) / prev * 100)}%` : "";
  const stat = (label: string, n: number | string, d: string, icon: string, bg: string, fg: string, note: string) => (
    <div className="card flex flex-col gap-2.5 p-[18px]">
      <div className="flex items-center justify-between"><span className="text-sm font-medium text-body">{label}</span><span className="flex h-[34px] w-[34px] items-center justify-center rounded-[10px]" style={{ background: bg, color: fg }}><Icon name={icon} size={17} /></span></div>
      <div className="flex items-baseline gap-2.5"><span className="font-display text-[34px] font-extrabold leading-none tracking-[-0.03em]">{n}</span><span className="text-[13px] font-bold text-green">{d}</span></div>
      <span className="text-xs text-muted">{note}</span>
    </div>
  );
  const qa = (icon: string, t: string, d: string, href: string) => (
    <Link href={href} className="flex items-center gap-3 rounded-[14px] border border-[#EFE9F8] bg-white p-3 text-ink no-underline hover:border-lav">
      <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] bg-[linear-gradient(135deg,#EDE4FF,#FFE1EF)] text-violet-d"><Icon name={icon} /></span>
      <span className="flex flex-col leading-[1.3]"><strong className="text-sm">{t}</strong><span className="text-[13px] text-muted">{d}</span></span>
    </Link>
  );
  const alert = (t: string, on: boolean, d: string) => (
    <div className="flex items-center gap-2.5 border-b border-line-3 py-2.5 last:border-0"><span className="flex-1 text-sm"><strong>{t}</strong><span className="block text-xs text-muted">{d}</span></span><Chip tone={on ? "mint" : "grey"}>{on ? "On" : "Not set up"}</Chip></div>
  );
  return (
    <>
      <TopBar title="Hello, team" crumb="Dashboard" sub="Here is what happened on videos.sparkbetatech.com this week." help={<>This is the summary page.<br /><b>New leads</b>: people who filled the form in the last 7 days.<br /><b>Calls booked</b>: leads you marked as Booked.<br /><b>Quick actions</b>: shortcuts to the jobs you do most.<br /><b>Lead alerts</b>: shows if email or WhatsApp alerts are switched on.<br />Use the menu on the left to move between pages.</>}>
        <a href="/" target="_blank" className="btn btn-soft min-h-11 px-4 text-sm"><Icon name="ext" size={16} />View live site</a>
        <Link href="/admin/portfolio" className="btn btn-dark min-h-11 px-[18px] text-sm"><Icon name="upload" size={16} />Upload video</Link>
      </TopBar>
      <div className="mb-[18px] grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
        {stat("New leads", week, delta, "inbox", "#FFE1EF", "#BE185D", "last 7 days")}
        {stat("Free edit requests", free, "", "pen", "#EDE4FF", "#6D28D9", "last 7 days")}
        {stat("Calls booked", booked, "", "cal", "#E0F2FE", "#0369A1", "status: Booked")}
        {stat("Live content", `${videos}/${posts}`, "", "film", "#DCF8EA", "#047857", "videos/blog posts")}
      </div>
      <div className="flex flex-wrap items-start gap-[18px]">
        <section className="card min-w-0 flex-[999_1_560px] p-[18px]">
          <div className="mb-3 flex items-center justify-between gap-3"><h2 className="m-0 font-display font-extrabold text-xl tracking-[-0.02em]">Latest leads</h2><Link href="/admin/leads" className="text-sm font-semibold text-violet-d no-underline">See all leads →</Link></div>
          <div className="overflow-x-auto rounded-[14px] border border-[#EFE9F8] bg-white">
            <table className="w-full min-w-[620px] border-separate border-spacing-0 text-sm">
              <thead><tr>{["Name", "Needs", "Came from", "Status", "When"].map((h) => <th key={h} scope="col" className="border-b border-[#EFE9F8] px-4 py-[11px] text-left text-xs font-bold uppercase tracking-[0.06em] text-muted">{h}</th>)}</tr></thead>
              <tbody>
                {leads.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-center text-muted">No leads yet. They appear here the moment someone sends the form.</td></tr>}
                {leads.map((l) => (
                  <tr key={String(l._id)}>
                    <th scope="row" className="border-b border-line-3 px-4 py-3 text-left font-semibold">{l.name}</th>
                    <td className="border-b border-line-3 px-4 py-3 text-body">{l.need}</td>
                    <td className="border-b border-line-3 px-4 py-3 text-body">{l.source}</td>
                    <td className="border-b border-line-3 px-4 py-3"><Chip tone={STATUS_TONE[l.status]}>{l.status}</Chip></td>
                    <td className="whitespace-nowrap border-b border-line-3 px-4 py-3 text-muted">{ago(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-[18px]">
          <section className="card flex flex-col gap-2.5 p-[18px]">
            <h2 className="m-0 mb-1 font-display font-extrabold text-xl tracking-[-0.02em]">Quick actions</h2>
            {qa("upload", "Upload a video", "Add it to the gallery or home carousel", "/admin/portfolio")}
            {qa("pen", "Write a blog post", "SEO checks built in", "/admin/blog/new")}
            {qa("layers", "Edit homepage sections", "Reorder, hide or edit any section", "/admin/sections")}
            {qa("sheet", "Export leads", "Download all leads as a CSV", "/admin/leads")}
          </section>
          <section className="card p-[18px]">
            <h2 className="m-0 mb-1 font-display font-extrabold text-xl tracking-[-0.02em]">Lead alerts</h2>
            {alert("Email alerts", Boolean(process.env.RESEND_API_KEY), "Sent to the alert inbox")}
            {alert("WhatsApp alerts", Boolean(process.env.CALLMEBOT_API_KEY), "Through CallMeBot")}
            {alert("Google Sheet sync", Boolean(process.env.GOOGLE_SHEET_ID) || sheet.on, "One row per lead")}
            <div className="mt-2 flex items-center gap-2">
              {sheet.url
                ? <a href={sheet.url} target="_blank" rel="noopener" className="btn btn-soft min-h-11 flex-1 px-4 text-sm"><Icon name="sheet" size={16} />Open leads sheet</a>
                : "canCreate" in sheet && sheet.canCreate
                  ? <form action={createLeadsSheet} className="flex-1"><button className="btn btn-soft min-h-11 w-full px-4 text-sm"><Icon name="sheet" size={16} />Create leads sheet</button></form>
                  : <span className="flex-1 text-xs text-muted">Connect Google Drive in Settings to turn this on.</span>}
              <Help title="Leads sheet">Every new lead is added as a new row in a Google Sheet called SparkBeta Videos - Leads, in the Google Drive connected in Settings. The sheet is only a copy: changing a lead&apos;s status here does not change the sheet. If someone deletes the sheet, a new one is made with all leads on the next lead.</Help>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
