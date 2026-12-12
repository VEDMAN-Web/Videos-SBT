import Link from "next/link";
import Image from "next/image";
import Icon from "@/components/Icon";
import type { Settings } from "@/lib/defaults";

export default function Footer({ s, wa }: { s: Settings; wa: string }) {
  const col = (title: string, links: [string, string][]) => (
    <div className="flex flex-col gap-2 text-sm">
      <span className="eyebrow !text-lav">{title}</span>
      {links.map(([t, h]) => <Link key={t} href={h} className="text-[#CFC8E8] no-underline hover:text-white">{t}</Link>)}
    </div>
  );
  return (
    <>
      <footer className="bg-ink px-6 pb-6 pt-10 text-[#CFC8E8]">
        <div className="wrap flex flex-col gap-7">
          <div className="flex flex-wrap justify-between gap-x-12 gap-y-7">
            <div className="flex max-w-[360px] flex-[1_1_280px] flex-col gap-3">
              <span className="flex items-center gap-2.5"><Image src="/logo.png" alt="" width={30} height={33} className="h-[33px] w-[30px] object-contain" /><span className="font-display text-[20px] font-extrabold tracking-[-0.03em] text-white">SparkBeta Videos</span></span>
              <p className="m-0 text-sm leading-[1.6]">Dedicated video editors for brands, creators and businesses. Edited for views, watch time and clicks.</p>
            </div>
            <div className="flex flex-wrap gap-x-14 gap-y-7">
              {col("Services", [["Video ads", "/#work"], ["Reels & Shorts", "/#work"], ["YouTube & podcasts", "/#work"], ["Dedicated editor", "/#pricing"]])}
              {col("Explore", [["Gallery", "/gallery"], ["Blog", "/blog"], ["Pricing", "/#pricing"], ["FAQ", "/#faq"]])}
              {col("Contact", [[`WhatsApp ${s.whatsappNumber}`, wa], ["Book a call", s.bookingUrl || "/#start"], ["Get a free edit", "/#start"]])}
            </div>
          </div>
          <div className="flex flex-wrap justify-between gap-x-6 gap-y-2.5 border-t border-white/10 pt-[18px] text-[13px]">
            <span>© {new Date().getFullYear()} SparkBeta Videos · a SparkBeta Tech company</span>
            <span className="flex gap-5"><Link href="/privacy" className="text-[#CFC8E8] no-underline">Privacy</Link><Link href="/terms" className="text-[#CFC8E8] no-underline">Terms</Link></span>
          </div>
        </div>
      </footer>
      <a href={wa} aria-label="Chat on WhatsApp" className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_rgba(37,211,102,0.35)]"><Icon name="wa" size={26} stroke={2} /></a>
    </>
  );
}
