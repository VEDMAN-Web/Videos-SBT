import { getSettings, waLink } from "@/lib/content";

export default async function Legal({ title, updated, children }: { title: string; updated: string; children: (c: { wa: string; phone: string; email: string }) => React.ReactNode }) {
  const s = await getSettings();
  return (
    <section className="px-6 py-14"><div className="mx-auto max-w-[760px]">
      <h1 className="m-0 font-display text-[40px] font-extrabold leading-[1.05] tracking-[-0.03em] min-[700px]:text-[44px]">{title}</h1>
      <p className="mt-2 text-sm text-muted">Last updated {updated}</p>
      <div className="prose-post mt-6 text-body">{children({ wa: waLink(s), phone: s.whatsappNumber, email: String(s.alertEmail || "") })}</div>
    </div></section>
  );
}
