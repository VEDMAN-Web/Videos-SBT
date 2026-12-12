import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import GalleryGrid from "@/components/site/GalleryGrid";
import { SectionHead } from "@/components/site/parts";
import { getSettings, getVideos, waLink } from "@/lib/content";
import { JsonLd, crumbsJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Video Editing Portfolio: Ads, Reels, YouTube & Demos | SparkBeta Videos",
  description: "Watch UGC ads, Reels, TikToks, podcasts, SaaS demos and property tours edited by SparkBeta Videos, with the views and clicks each one earned.",
  alternates: { canonical: "/gallery" },
  openGraph: { images: ["/samples/showreel.jpg"] },
};

export default async function GalleryPage() {
  const [videos, s] = await Promise.all([getVideos(), getSettings()]);
  const stat = (n: string, l: string) => (
    <div className="rounded-2xl border border-line bg-white/75 px-[18px] py-3.5"><div className="font-display text-[26px] font-extrabold leading-[1.1] tracking-[-0.03em]">{n}</div><div className="text-[13px] text-muted">{l}</div></div>
  );
  return (
    <>
      <JsonLd data={crumbsJsonLd([["Home", "/"], ["Gallery", "/gallery"]])} />
      <section className="px-6 pb-7 pt-12" style={{ background: "radial-gradient(60% 80% at 90% 0%, #FFE3F1 0%, rgba(255,227,241,0) 60%), radial-gradient(50% 70% at 0% 0%, #EDE4FF 0%, rgba(237,228,255,0) 65%), #FFFBF7" }}>
        <div className="wrap">
          <SectionHead as="h1" eyebrow="Gallery" heading="Every edit," highlight="with its numbers." intro="Ads, Reels, podcasts, demos and tours from our editors. Each one shows the views and clicks it earned." />
          <div className="grid max-w-[620px] grid-cols-3 gap-2.5">{stat(s.projects, "projects delivered")}{stat(s.rating, "client rating")}{stat(s.turnaround, "short-form turnaround")}</div>
        </div>
      </section>
      <section className="border-t border-line-3 bg-white px-6 pb-14 pt-7">
        <div className="wrap"><GalleryGrid videos={videos} cats={s.categories} /></div>
      </section>
      <section className="bg-white px-6 pb-14">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[22px] border border-[#E5DCF7] p-7" style={{ background: "linear-gradient(120deg, #F1E9FF 0%, #FFE6F2 55%, #FFEEDF 100%)" }}>
          <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-1.5"><h2 className="h2 m-0">Want your video <span className="hl">in this gallery?</span></h2><p className="desc m-0 text-base text-body">Send one clip. We edit it free and send it back in {s.turnaround}.</p></div>
          <div className="flex flex-wrap gap-2.5"><Link href="/#start" className="btn btn-dark min-h-[52px] px-[22px] text-base">Get my free edit</Link><a href={waLink(s)} target="_blank" rel="noopener" className="btn btn-mint min-h-[52px] px-5 text-base"><Icon name="wa" size={16} stroke={2} />WhatsApp us</a></div>
        </div>
      </section>
    </>
  );
}
