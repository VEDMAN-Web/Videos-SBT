"use client";
import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { parseVideoLink } from "@/lib/media";

/** Splits text into words that slide up one after another. */
function Words({ text, from }: { text?: string; from: number }) {
  return <>{(text || "").split(" ").filter(Boolean).map((w, k) => <span key={k}><span className="word"><span style={{ ["--d" as string]: `${from + k * 70}ms` }}>{w}</span></span> </span>)}</>;
}

type Aud = { label: string; start: string; stopWord?: string; middle: string; highlight: string; sub: string };

export default function Hero({ c, wa, rating, projects, ad = false }: { c: Record<string, any>; wa: string; rating: string; projects: string; ad?: boolean }) {
  const auds = (c.audiences as Aud[]) || [];
  const [i, setI] = useState(0);
  const a = auds[i] || auds[0];
  const reel = parseVideoLink(c.showreelVideoUrl);
  const [playing, setPlaying] = useState(false);
  const glass = "absolute flex items-center gap-2.5 rounded-[14px] border border-white bg-white/90 px-3.5 py-2.5 shadow-[0_12px_30px_rgba(76,52,140,0.16)]";
  return (
    <section id="top" className="relative overflow-hidden px-6 pb-8 pt-10" style={{ background: "radial-gradient(60% 70% at 88% 8%, #FFE3F1 0%, rgba(255,227,241,0) 60%), radial-gradient(50% 60% at 4% 0%, #EDE4FF 0%, rgba(237,228,255,0) 65%), #FFFBF7" }}>
      <span aria-hidden className="blob left-[-120px] top-[-80px] h-[340px] w-[340px]" style={{ ["--c" as string]: "#E4D7FF" }} />
      <span aria-hidden className="blob right-[-100px] top-[40px] h-[300px] w-[300px]" style={{ ["--c" as string]: "#FFD1E6", animationDelay: "-6s" }} />
      <span aria-hidden className="blob bottom-[-140px] left-[40%] h-[280px] w-[280px]" style={{ ["--c" as string]: "#FFDDC2", animationDelay: "-12s" }} />
      <div className="wrap relative flex flex-wrap items-center gap-x-14 gap-y-10">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col items-start gap-5">
          <div className="anim-rise flex flex-wrap items-center gap-3">
            {!ad && <div role="group" aria-label="Who are you?" className="flex gap-1 rounded-full border border-line bg-white p-1">
              {auds.map((x, k) => (
                <button key={x.label} type="button" aria-pressed={k === i} onClick={() => setI(k)} className={`min-h-10 rounded-full border px-4 text-sm font-semibold ${k === i ? "border-ink bg-ink text-white" : "border-transparent bg-white text-body"}`}>{x.label}</button>
              ))}
            </div>}
            <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-green"><span className="h-2 w-2 rounded-full bg-[#10B981] shadow-[0_0_0_4px_rgba(16,185,129,0.18)]" />{c.badge}</span>
          </div>
          <h1 key={i} className={`m-0 font-display ${ad ? "text-[clamp(29px,3vw,42px)]" : "text-[clamp(36px,4.2vw,56px)]"} font-extrabold leading-[1.07] tracking-[-0.035em]`} style={{ ["--d" as string]: "80ms" }}>
            {ad ? <><Words text={c.adStart} from={60} />{c.adStopWord && <><span className="stop">{c.adStopWord}</span> <br className="min-[640px]:hidden" /></>}<Words text={c.adMiddle} from={380} /><br /><span className="whitespace-nowrap"><Words text={c.adBeforePrice} from={500} /><span className="word"><span className="hl" style={{ ["--d" as string]: "560ms" }}>{c.adHighlight}</span></span></span></> : <><Words text={a?.start} from={60} /><span className="stop">{a?.stopWord || c.stopWord}</span> <Words text={a?.middle} from={380} /><span className="word"><span className="hl" style={{ ["--d" as string]: "560ms" }}>{a?.highlight}</span></span></>}
          </h1>
          <p className="desc anim-rise m-0 max-w-[520px] text-[17px] text-body" style={{ ["--d" as string]: "160ms" }}>{ad ? c.adSub : a?.sub}</p>
          <div className="anim-rise flex flex-wrap gap-2.5" style={{ ["--d" as string]: "240ms" }}>
            <Link href="/#start" data-source={ad ? "Hero (ad)" : "Hero"} className="sheen group btn btn-dark min-h-[50px] gap-2.5 py-0 pl-[22px] pr-2 text-base">{c.primaryCta}<span className="grad-pastel flex h-9 w-9 items-center justify-center rounded-full text-ink transition-transform group-hover:translate-x-1"><Icon name="arrowR" size={16} stroke={2.4} /></span></Link>
            <a href={wa} target="_blank" rel="noopener" className="btn btn-mint min-h-[50px] px-5 text-base"><Icon name="wa" size={18} />{c.whatsappCta}</a>
          </div>
          <div className="anim-rise flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-body" style={{ ["--d" as string]: "320ms" }}>
            <span className="inline-flex items-center gap-1.5"><span role="img" aria-label="5 out of 5 stars" className="tracking-[1px] text-[#F59E0B]">★★★★★</span><strong className="text-ink">{rating} client rating</strong></span>
            <span aria-hidden className="hidden h-1 w-1 rounded-full bg-[#CFC6E4] min-[560px]:block" />
            <span><strong className="text-ink">{projects}</strong> projects delivered</span>
            <span aria-hidden className="hidden h-1 w-1 rounded-full bg-[#CFC6E4] min-[560px]:block" />
            <span>{c.trustFree}</span>
          </div>
        </div>
        <div className="anim-rise relative min-w-0 flex-[1_1_460px] pb-[30px] pt-[18px]" style={{ ["--d" as string]: "200ms" }}>
          <div data-tilt="5" className="relative aspect-[16/10] w-[86%] overflow-hidden rounded-[22px] shadow-[0_24px_60px_rgba(76,52,140,0.18)]">
            {reel && playing ? <iframe src={reel.embed} title={c.showreelLabel} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen className="absolute inset-0 z-10 h-full w-full border-0 bg-black" /> : reel && <button type="button" onClick={() => setPlaying(true)} aria-label={`Play: ${c.showreelLabel}`} className="absolute inset-0 z-[5]" />}
            <img src={c.showreelImage} alt="Creator filming herself with a phone and ring light" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(22,17,43,0.25)_0%,rgba(22,17,43,0)_30%,rgba(22,17,43,0)_60%,rgba(22,17,43,0.6)_100%)]" />
            <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-[11px] py-[5px] text-[13px] font-bold min-[900px]:left-1/2 min-[900px]:-translate-x-1/2"><Icon name="play" size={11} style={{ color: "#EC4899" }} />{c.showreelViews}</span>
            <span className="absolute bottom-3.5 left-4 flex items-center gap-2.5 text-sm font-semibold text-white"><span className="play-pulse flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink"><Icon name="play" size={16} /></span>{c.showreelLabel}</span>
          </div>
          <div className="float absolute bottom-0 right-0 aspect-[9/16] w-[36%] overflow-hidden rounded-[22px] border-[5px] border-white bg-[#EDE6FF] shadow-[0_24px_50px_rgba(76,52,140,0.28)] min-[900px]:w-[31%]">
            <img src={c.phoneImage} alt="Creator holding a serum bottle in a vertical ad" className="absolute inset-0 h-full w-full object-cover" />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(22,17,43,0.3)_0%,rgba(22,17,43,0)_22%,rgba(22,17,43,0)_62%,rgba(22,17,43,0.5)_100%)]" />
            <span className="absolute left-2 top-2 inline-flex items-center gap-1 text-[11px] font-bold text-white"><Icon name="play" size={10} />{c.phoneViews}</span>
            <div className="absolute bottom-[30%] right-1.5 flex flex-col items-center gap-2 text-[10px] font-bold text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.5)]">
              <span className="flex flex-col items-center"><Icon name="heart" size={18} style={{ color: "#FF4D8D" }} />{c.phoneLikes}</span>
              <span className="flex flex-col items-center"><Icon name="comment" size={17} />{c.phoneComments}</span>
              <span className="flex flex-col items-center"><Icon name="share" size={17} />{c.phoneShares}</span>
            </div>
            <span className="absolute bottom-[14%] left-2 right-[30px] text-xs font-extrabold leading-[1.2] text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]">{c.phoneCaption} <span className="bg-[#FDE047] px-[3px] text-ink [text-shadow:none]">{c.phoneHighlight}</span></span>
          </div>
          <div className={`${glass} float -left-2.5 top-0 hidden min-[900px]:flex`} style={{ ["--d" as string]: "-1.5s" }}>
            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-mint text-green"><Icon name="trend" size={16} stroke={2.2} /></span>
            <span className="leading-[1.25]"><span className="block text-xs text-muted">{c.ctrLabel}</span><strong className="font-display text-lg">{c.ctrValue} <span className="font-sans text-xs text-green">{c.ctrDelta}</span></strong></span>
          </div>
          <div className={`${glass} float -left-2.5 top-[44%] hidden min-[900px]:flex`} style={{ ["--d" as string]: "-3s" }}>
            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#FFE1EF] text-pink-d"><Icon name="heart" size={16} /></span>
            <span className="leading-[1.25]"><span className="block text-xs text-muted">{c.engagementLabel}</span><strong className="font-display text-lg">{c.engagementValue} <span className="font-sans text-xs text-green">{c.engagementDelta}</span></strong></span>
          </div>
        </div>
      </div>
    </section>
  );
}
