import Link from "next/link";
import Icon from "@/components/Icon";
import type { VideoData } from "@/lib/content";
import { PlayLink } from "./Player";

export function SectionHead({ eyebrow, heading, highlight, intro, as = "h2" }: { eyebrow?: string; heading?: string; highlight?: string; intro?: string; as?: "h1" | "h2" }) {
  const H = as;
  return (
    <div data-reveal className="mb-6 flex flex-col gap-2">
      {eyebrow && <span className="eyebrow eyebrow-line">{eyebrow}</span>}
      <H className={as === "h1" ? "m-0 font-display text-[clamp(34px,4vw,52px)] font-extrabold leading-[1.06] tracking-[-0.03em]" : "h2 m-0"}>
        {heading} {highlight && <span className="hl">{highlight}</span>}
      </H>
      {intro && <p className="lead m-0">{intro}</p>}
    </div>
  );
}

export function Metrics({ m }: { m: string[] }) {
  return (
    <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-xs font-semibold text-body">
      {m.map((x, i) => <span key={i} className={i === 0 ? "text-pink-d" : ""}>{i === 0 ? `▶ ${x}` : x}</span>)}
    </div>
  );
}

const PlayDot = () => (
  <span className="absolute left-1/2 top-[46%] flex h-[44px] w-[44px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 transition-transform duration-300 group-hover:scale-110 group-hover:[animation:pulse-ring_1.6s_ease-out_infinite]"><Icon name="play" size={16} /></span>
);

export function VerticalCard({ v, sizes = "(max-width: 900px) 50vw, 25vw" }: { v: VideoData; sizes?: string }) {
  return (
    <figure className="m-0 flex flex-col gap-2.5">
      <PlayLink slug={v.slug} className="zoom-img group relative block aspect-[9/16] overflow-hidden rounded-2xl bg-[#EDE6FF] hover:shadow-[0_22px_44px_rgba(76,52,140,0.25)]" tilt={8} label={`Watch ${v.title}`}>
        {v.thumbnailUrl && <img src={v.thumbnailUrl} alt={v.title} loading="lazy" decoding="async" sizes={sizes} className="absolute inset-0 h-full w-full object-cover" />}
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(22,17,43,0)_55%,rgba(22,17,43,0.55)_100%)]" />
        {v.platformTag && <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-[9px] py-[3px] text-xs font-bold text-ink">{v.platformTag}</span>}
        {v.duration && <span className="absolute right-2.5 top-2.5 rounded-full bg-[rgba(22,17,43,0.6)] px-2 py-[3px] text-xs font-semibold text-white">{v.duration}</span>}
        <PlayDot />
        {v.caption && (
          <span className="absolute inset-x-2.5 bottom-3.5 text-center text-sm font-extrabold leading-[1.25] text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]">
            {v.caption} {v.highlight && <span className="px-1 text-ink [text-shadow:none]" style={{ background: v.highlightColor || "#FDE047" }}>{v.highlight}</span>}
          </span>
        )}
      </PlayLink>
      <figcaption className="flex flex-col gap-1"><div className="text-[15px] font-semibold leading-snug">{v.title}</div><Metrics m={v.metrics} /></figcaption>
    </figure>
  );
}

export function HorizontalCard({ v }: { v: VideoData }) {
  return (
    <figure className="m-0 flex flex-col gap-2.5">
      <PlayLink slug={v.slug} className="zoom-img group relative block aspect-video overflow-hidden rounded-2xl bg-[#EDE6FF] hover:shadow-[0_22px_44px_rgba(76,52,140,0.22)]" tilt={4} label={`Watch ${v.title}`}>
        {v.thumbnailUrl && <img src={v.thumbnailUrl} alt={v.title} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
        {v.platformTag && <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-[9px] py-[3px] text-xs font-bold text-ink">{v.platformTag}</span>}
        {v.duration && <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[rgba(22,17,43,0.6)] px-2 py-[3px] text-xs font-semibold text-white">{v.duration}</span>}
        <span className="absolute left-1/2 top-1/2 flex h-[44px] w-[44px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 transition-transform duration-300 group-hover:scale-110 group-hover:[animation:pulse-ring_1.6s_ease-out_infinite]"><Icon name="play" size={16} /></span>
      </PlayLink>
      <figcaption className="flex flex-col gap-1"><div className="text-[15px] font-semibold leading-snug">{v.title}</div><Metrics m={v.metrics} /></figcaption>
    </figure>
  );
}

export function SubHead({ title, note, link, href }: { title: string; note: string; link: string; href: string }) {
  return (
    <div data-reveal className="mb-3.5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1"><h3 className="m-0 font-display text-[20px] font-bold tracking-[-0.02em]">{title}</h3><span className="text-sm text-muted">{note}</span></div>
      <Link href={href} className="text-sm font-semibold text-violet-d no-underline">{link} →</Link>
    </div>
  );
}

export const Check = ({ c = "#059669", size = 16 }: { c?: string; size?: number }) => <Icon name="check" size={size} stroke={2.4} style={{ color: c, flexShrink: 0, marginTop: 3 }} />;
