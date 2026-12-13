import Link from "next/link";
import Icon from "@/components/Icon";
import Carousel from "./Carousel";
import LeadForm from "./LeadForm";
import { Screen } from "./Player";
import { Check, HorizontalCard, SectionHead, SubHead, VerticalCard } from "./parts";
import { fill, type VideoData } from "@/lib/content";
import type { Settings } from "@/lib/defaults";

type C = Record<string, any>;
const ICON_BG: [string, string][] = [["#EDE4FF", "#6D28D9"], ["#FFE1EF", "#BE185D"], ["#FFE8D6", "#C2410C"], ["#DCF8EA", "#047857"], ["#E0F2FE", "#0369A1"]];
const PROOF_ICONS = ["film", "star", "clock", "user"];
const delay = (i: number) => ({ ["--d" as string]: `${Math.min(i, 7) * 70}ms` }) as React.CSSProperties;

export function Proof({ c, s }: { c: C; s: Settings }) {
  return (
    <section className="bg-cream px-6 pb-8">
      <div className="wrap grid grid-cols-2 gap-3 min-[900px]:grid-cols-4">
        {(c.cards as C[]).map((card, i) => (
          <div key={i} data-reveal style={delay(i)} className="lift flex flex-col items-start gap-2.5 rounded-[18px] border border-line bg-white p-3.5 min-[560px]:flex-row min-[560px]:gap-3 min-[560px]:p-4 min-[560px]:items-center min-[900px]:px-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] min-[560px]:h-11 min-[560px]:w-11 min-[560px]:rounded-[13px]" style={{ background: `linear-gradient(135deg, ${ICON_BG[i % 5][0]}, #FFE1EF)`, color: ICON_BG[i % 5][1] }}><Icon name={PROOF_ICONS[i] || "star"} size={19} stroke={1.8} /></span>
            <div className="min-w-0">
              <div data-count className="whitespace-nowrap font-display text-[21px] font-extrabold leading-none tracking-[-0.03em] min-[900px]:text-[25px]">{fill(card.title, s)}</div>
              <div className="mt-1.5 text-[12px] font-medium leading-snug text-muted min-[560px]:text-[13px]">{card.text}</div>
            </div>
          </div>
        ))}
      </div>
      <div data-reveal className="wrap mt-5 flex flex-col gap-3 border-t border-line pt-[18px] min-[900px]:flex-row min-[900px]:items-center min-[900px]:gap-6">
        <span className="eyebrow shrink-0">{c.platformsLabel}</span>
        <div className="marquee min-w-0 flex-1 overflow-hidden">
          <div className="marquee-track gap-0 text-[15px] font-semibold text-body">
            {[0, 1].map((k) => (
              <div key={k} aria-hidden={k === 1} className="flex shrink-0 items-center">
                {(c.platforms as string[]).map((p) => <span key={p} className="flex items-center gap-5 pr-5 whitespace-nowrap">{p}<span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[linear-gradient(135deg,#c4b5fd,#f9a8d4)]" /></span>)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Work({ c, videos, seconds }: { c: C; videos: VideoData[]; seconds: number }) {
  const v = videos.filter((x) => x.format === "vertical");
  const h = videos.filter((x) => x.format === "horizontal");
  return (
    <section id="work" className="border-t border-line-3 bg-white px-6 py-12">
      <div className="wrap">
        <SectionHead eyebrow={c.eyebrow} heading={c.heading} highlight={c.highlight} intro={c.intro} />
        {v.length > 0 && (
          <div className="mb-9">
            <SubHead title={c.verticalTitle} note={c.verticalNote} link={c.galleryLink} href="/gallery" />
            <div data-reveal><Carousel label="vertical videos" seconds={seconds} kDesktop={5} kMobile={2}>{v.map((x) => <VerticalCard key={x.slug} v={x} />)}</Carousel></div>
          </div>
        )}
        {h.length > 0 && (
          <div>
            <SubHead title={c.horizontalTitle} note={c.horizontalNote} link={c.galleryLink} href="/gallery" />
            <div data-reveal><Carousel label="horizontal videos" seconds={seconds} kDesktop={3} kMobile={1} arrowTop="32%">{h.map((x) => <HorizontalCard key={x.slug} v={x} />)}</Carousel></div>
          </div>
        )}
      </div>
    </section>
  );
}

type Side = { label: string; videoUrl: string; image: string; notes: string[] };
const side = (p: C, k: "before" | "after"): Side => ({ label: String(p[`${k}Label`] || ""), videoUrl: String(p[`${k}VideoUrl`] || "").trim(), image: String(p[`${k}Image`] || "").trim(), notes: ((p[`${k}Notes`] as string[]) || []).filter(Boolean) });
const hasMedia = (x: Side) => !!(x.videoUrl || x.image);

function BaCard({ x, after, vertical, title, result, d }: { x: Side; after: boolean; vertical: boolean; title: string; result?: string; d: number }) {
  return (
    <figure data-reveal style={delay(d)} className={`m-0 flex flex-col gap-2.5 ${vertical ? "mx-auto w-full max-w-[340px]" : ""}`}>
      <div className={`relative overflow-hidden rounded-[18px] ${vertical ? "aspect-[9/16]" : "aspect-video"} ${after ? "bg-[#EDE6FF] shadow-[0_20px_50px_rgba(76,52,140,0.18)]" : "bg-[#E9E6EF]"}`}>
        {x.videoUrl ? <Screen v={{ slug: `ba-${title}`, title, videoUrl: x.videoUrl, thumbnailUrl: x.image } as unknown as VideoData} /> : <img src={x.image} alt={title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
        <span className={`pointer-events-none absolute left-3 top-3 rounded-full px-3 py-1 text-[13px] font-bold ${after ? "bg-ink text-white" : "bg-white/90"}`}>{x.label || (after ? "After" : "Before")}</span>
        {after && result && <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold"><Icon name="play" size={10} style={{ color: "#EC4899" }} />{result}</span>}
      </div>
      {x.notes.length > 0 && <figcaption className={`flex flex-wrap gap-x-4 gap-y-1.5 text-sm ${after ? "text-body" : "text-muted"}`}>{x.notes.map((n, i) => <span key={i}>{n}</span>)}</figcaption>}
    </figure>
  );
}

/** Before/after pairs. A pair shows only when both sides have a video link or a picture; no complete pair = no section. */
export function BeforeAfter({ c }: { c: C }) {
  const pairs = ((c.pairs as C[]) || []).map((p) => ({ p, b: side(p, "before"), a: side(p, "after") })).filter(({ b, a }) => hasMedia(b) && hasMedia(a) && (b.videoUrl || a.videoUrl ? b.videoUrl !== a.videoUrl : b.image !== a.image));
  if (!pairs.length) return null;
  return (
    <section className="bg-mist px-6 py-12">
      <div className="wrap">
        <SectionHead eyebrow={c.eyebrow} heading={c.heading} highlight={c.highlight} intro={c.intro} />
        <div className="flex flex-col gap-10">
          {pairs.map(({ p, b, a }, i) => {
            const vertical = String(p.shape || "").toLowerCase().startsWith("v");
            return (
              <div key={i} className="flex flex-col gap-3.5">
                {p.caption && <h3 data-reveal className="m-0 text-lg font-semibold">{p.caption}</h3>}
                <div className={`grid w-full gap-3.5 ${vertical ? "grid-cols-2 min-[760px]:mx-auto min-[760px]:max-w-[760px]" : "grid-cols-1 min-[760px]:grid-cols-2"}`}>
                  <BaCard x={b} after={false} vertical={vertical} title={`${p.caption || "Video"} before editing`} d={0} />
                  <BaCard x={a} after vertical={vertical} title={`${p.caption || "Video"} after our edit`} result={p.afterResult} d={2} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Services({ c }: { c: C }) {
  return (
    <section className="px-6 py-12">
      <div className="wrap">
        <SectionHead eyebrow={c.eyebrow} heading={c.heading} highlight={c.highlight} intro={c.intro} />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-3">
          {(c.items as C[]).map((it, i) => (
            <div key={i} data-reveal style={delay(i)} className="lift group flex flex-col items-start gap-3 rounded-2xl border border-line bg-white p-[18px]">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" style={{ background: ICON_BG[i % 5][0], color: ICON_BG[i % 5][1] }}><Icon name={it.icon} size={20} stroke={1.8} /></span>
              <div className="min-w-0"><h3 className="m-0 mb-1 text-base font-semibold leading-snug">{it.title}</h3><p className="desc m-0 text-sm text-muted">{it.text}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Comparison({ c }: { c: C }) {
  const [a, b, us] = c.columns as string[];
  const strike = "text-[#8A84A0] line-through decoration-[#F43F5E] decoration-2";
  return (
    <section className="px-6 py-12" style={{ background: "linear-gradient(180deg, #F7F3FF 0%, #FFF1F7 100%)" }}>
      <div className="wrap">
        <SectionHead eyebrow={c.eyebrow} heading={c.heading} highlight={c.highlight} intro={c.intro} />
        <div data-reveal className="grad-pastel rounded-[22px] p-[2px] shadow-[0_24px_60px_rgba(124,58,237,0.14)]">
          <div className="overflow-x-auto rounded-[20px] bg-white">
            <table className="w-full min-w-[760px] border-separate border-spacing-0 text-[15px]">
              <thead>
                <tr>
                  <th scope="col" className="w-[28%] border-b border-line px-5 py-[18px] text-left text-[13px] font-bold uppercase tracking-[0.08em] text-muted">What you get</th>
                  <th scope="col" className="w-[22%] border-b border-line px-5 py-[18px] text-left font-semibold text-muted">{a}</th>
                  <th scope="col" className="w-[22%] border-b border-line px-5 py-[18px] text-left font-semibold text-muted">{b}</th>
                  <th scope="col" className="w-[28%] border-b border-l-2 border-b-[#DCCCFA] border-l-lav bg-[linear-gradient(135deg,#F1E9FF,#FFE6F2)] px-5 py-[18px] text-left text-base font-extrabold text-ink">{us}</th>
                </tr>
              </thead>
              <tbody>
                {(c.rows as C[]).map((r, i, arr) => {
                  const bb = i < arr.length - 1 ? "border-b border-line-3" : "";
                  return (
                    <tr key={i}>
                      <th scope="row" className={`${bb} px-5 py-[15px] text-left font-semibold text-ink`}>{r.label}</th>
                      <td className={`${bb} px-5 py-[15px]`}><span className={strike}>{r.a}</span></td>
                      <td className={`${bb} px-5 py-[15px]`}><span className={strike}>{r.b}</span></td>
                      <td className={`${bb} border-l-2 border-l-lav bg-[#FAF6FF] px-5 py-[15px] font-bold text-ink`}><span className="inline-flex items-center gap-2"><Icon name="check" size={16} stroke={2.6} style={{ color: "#059669" }} />{r.us}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div data-reveal className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[18px] bg-ink px-6 py-5 text-white">
          <div className="flex flex-col gap-0.5"><span className="text-[13px] font-semibold text-lav">{c.bannerSmall}</span><span className="font-display text-[24px] font-extrabold tracking-[-0.02em]">{c.bannerBig}</span></div>
          <Link href="/#pricing" className="btn btn-grad min-h-12 px-5 text-[15px]">{c.bannerCta}</Link>
        </div>
        <p className="m-0 mt-2.5 text-[13px] text-muted">{c.footnote}</p>
      </div>
    </section>
  );
}

function PriceText({ t }: { t: string }) {
  const m = t.match(/^(\$[\d,.-]+)(.*)$/);
  return m ? <span><strong className="text-ink">{m[1]}</strong>{m[2]}</span> : <span>{t}</span>;
}

const waTo = (num: string, text: string) => `https://wa.me/${num}?text=${encodeURIComponent(text)}`;

export function Pricing({ c, waNumber }: { c: C; waNumber: string }) {
  const plans = (c.plans as C[]) || [], others = (c.otherPlans as C[]) || [];
  return (
    <section id="pricing" className="px-6 py-12">
      <div className="wrap">
        <SectionHead eyebrow={c.eyebrow} heading={c.heading} highlight={c.highlight} intro={c.intro} />
        <div className="grid grid-cols-1 items-stretch gap-4 min-[900px]:grid-cols-3">
          <div data-reveal className="lift flex flex-col gap-3.5 rounded-[20px] border border-[#BDEBD5] p-6" style={{ background: "linear-gradient(160deg, #E7FAF1, #F4FCF8)" }}>
            <div className="flex flex-col gap-1"><span className="text-[15px] font-bold text-mint-d">Free first edit</span><span className="text-[13px] text-body">Try us before you pay</span></div>
            <div className="flex flex-wrap items-baseline gap-x-1.5 font-display text-[34px] font-extrabold leading-none tracking-[-0.03em] text-mint-d">$0<span className="font-sans text-[15px] font-medium tracking-normal text-body">{c.freeTitle}</span></div>
            <ul className="m-0 flex flex-grow list-none flex-col gap-[9px] border-t border-[#BDEBD5] p-0 pt-3.5 text-sm text-body">
              {(c.freePoints as string[]).map((p) => <li key={p} className="flex gap-2"><Check c="#059669" />{p}</li>)}
            </ul>
            <Link href="/#start" className="sheen btn btn-dark min-h-12 text-[15px]">{c.freeCta}</Link>
          </div>
          {plans.map((pl, i) => (
            <div key={i} data-reveal className={`lift relative flex flex-col gap-3.5 ${pl.featured ? "ring-anim rounded-[22px] px-6 py-[26px] shadow-[0_28px_60px_rgba(124,58,237,0.2)]" : "rounded-[20px] border border-line bg-white p-6"}`} style={{ ...delay(i + 1), ...(pl.featured ? { ["--ring-bg" as string]: "linear-gradient(160deg, #F1E9FF 0%, #FFE6F2 55%, #FFEEDF 100%)" } : {}) }}>
              {pl.badge && <span className="absolute -top-[13px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3.5 py-[5px] text-xs font-bold text-white">{pl.badge}</span>}
              <div className="flex flex-col gap-1"><span className="text-[15px] font-bold" style={{ color: pl.color }}>{pl.name}</span><span className={`text-[13px] ${pl.featured ? "text-body" : "text-muted"}`}>Best for: {pl.bestFor}</span></div>
              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 font-display text-[34px] font-extrabold leading-none tracking-[-0.03em]">{pl.price}<span className={`whitespace-nowrap font-sans text-[15px] font-medium tracking-normal ${pl.featured ? "text-body" : "text-muted"}`}>{pl.unit}</span></div>
              <ul className={`m-0 flex flex-grow list-none flex-col gap-[9px] border-t p-0 pt-3.5 text-sm text-body ${pl.featured ? "border-[rgba(124,58,237,0.2)]" : "border-line-3"}`}>
                {((pl.points as string[]) || []).map((pt) => <li key={pt} className="flex gap-2"><Check c={pl.featured ? "#7C3AED" : "#059669"} />{pt}</li>)}
              </ul>
              {pl.metaLabel && <div className={`flex justify-between gap-2 rounded-xl px-3 py-2.5 text-[13px] text-body ${pl.featured ? "bg-white/75" : "bg-mist"}`}><span>{pl.metaLabel}</span><strong className="text-ink">{pl.metaValue}</strong></div>}
              <a href={waTo(waNumber, `Hi SparkBeta Videos! I'm interested in the ${pl.name} plan (${pl.price} ${pl.unit}). Can we start with my free edit?`)} target="_blank" rel="noopener" className={`btn ${pl.featured ? "sheen btn-dark min-h-[52px] text-base" : "btn-soft min-h-12 text-[15px]"}`}><Icon name="wa" size={16} />{pl.cta}</a>
            </div>
          ))}
        </div>
        {others.length > 0 && (
          <details data-reveal className="group mt-4 rounded-[18px] border border-line bg-white">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-[15px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              <span>{c.otherLabel} <span className="font-normal text-muted">· {others.map((o) => o.name).join(", ")}</span></span>
              <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mist text-lg leading-none transition-transform group-open:rotate-45">+</span>
            </summary>
            <div className="grid grid-cols-1 gap-3 border-t border-line-3 p-4 min-[760px]:grid-cols-2">
              {others.map((o, i) => (
                <div key={i} className="flex flex-col gap-2.5 rounded-2xl bg-mist p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"><strong className="text-[15px]">{o.name}</strong><span className="text-[13px] text-muted">Best for: {o.bestFor}</span></div>
                  <div className="flex flex-wrap items-baseline gap-x-1.5 font-display text-2xl font-extrabold leading-none tracking-[-0.02em]">{o.price}<span className="font-sans text-sm font-medium tracking-normal text-muted">{o.unit}</span></div>
                  <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm text-body">
                    {((o.rows as string[][]) || []).map(([l, r], k) => <li key={k} className="flex flex-wrap justify-between gap-x-2"><span>{l}</span><strong className="text-ink">{r}</strong></li>)}
                  </ul>
                  <a href={waTo(waNumber, `Hi SparkBeta Videos! I'm interested in ${o.name} (${o.price} ${o.unit}). Can we start with my free edit?`)} target="_blank" rel="noopener" className="btn btn-soft mt-1 min-h-11 self-start bg-white px-4 text-sm"><Icon name="wa" size={15} />{o.cta}</a>
                </div>
              ))}
            </div>
          </details>
        )}
        <div data-reveal className="mt-3.5 flex flex-wrap items-center gap-x-[22px] gap-y-2.5 rounded-[14px] bg-mist px-[18px] py-3.5 text-sm text-body">
          <span className="font-bold text-ink">{c.includesLabel}</span>
          {(c.includes as string[]).map((x) => <span key={x}>{x}</span>)}
        </div>
      </div>
    </section>
  );
}

export function How({ c }: { c: C }) {
  return (
    <section id="how" className="bg-mist px-6 py-12">
      <div className="wrap">
        <SectionHead eyebrow={c.eyebrow} heading={c.heading} highlight={c.highlight} intro={c.intro} />
        <ol className="m-0 grid list-none grid-cols-1 gap-3 p-0 min-[760px]:grid-cols-2">
          {(c.steps as C[]).map((st, i) => (
            <li key={i} data-reveal style={delay(i)} className="lift flex items-start gap-4 rounded-2xl border border-line bg-white p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#EDE4FF,#FFE1EF)] font-display text-sm font-extrabold text-violet-d">{String(i + 1).padStart(2, "0")}</span>
              <div className="min-w-0 flex-1">
                <h3 className="m-0 mb-1 text-base font-semibold leading-snug">{st.title}</h3>
                <p className="desc m-0 text-sm text-muted">{st.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div data-reveal className="mt-3 grid gap-x-6 gap-y-3 rounded-2xl bg-ink px-6 py-4 text-white min-[800px]:grid-cols-[1.3fr_1fr_1fr] min-[800px]:items-center">
          <div><span className="eyebrow !text-lav">{c.shiftLabel}</span><p className="m-0 mt-1 text-[13px] text-[#CFC8E8]">{c.shiftNote}</p></div>
          {(c.shifts as C[]).map((sh, i) => (
            <div key={i} className="flex flex-wrap items-baseline gap-x-2 text-sm text-[#CFC8E8]">{sh.city}<span aria-hidden className="text-white/40">→</span><strong className="font-display text-[17px] text-pink">{sh.india}</strong></div>
          ))}
        </div>
      </div>
    </section>
  );
}

const initials = (t: string) => t.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "★";

export function Reviews({ c }: { c: C }) {
  const av: [string, string][] = [["linear-gradient(135deg,#EDE4FF,#FFE1EF)", "#6D28D9"], ["linear-gradient(135deg,#DCF8EA,#E0F2FE)", "#047857"], ["linear-gradient(135deg,#FFE8D6,#FFE1EF)", "#C2410C"]];
  return (
    <section className="px-6 py-12">
      <div className="wrap">
        <SectionHead eyebrow={c.eyebrow} heading={c.heading} highlight={c.highlight} />
        <div className="grid grid-cols-1 gap-3.5 min-[860px]:grid-cols-3">
          {(c.items as C[]).map((r, i) => {
            const stars = Math.max(1, Math.min(5, Math.round(Number(r.stars) || 5)));
            const name = String(r.name || r.who || "").trim(), role = [r.role, r.company].filter(Boolean).join(", ") || String(r.what || "");
            const pic = r.photoImage || r.logoImage, src = String(r.source || "").trim();
            const badge = src ? (/^direct/i.test(src) ? "Direct client" : `Verified on ${src}`) : "";
            return (
              <figure key={i} data-reveal style={delay(i)} className="lift m-0 flex flex-col gap-3 rounded-[18px] border border-line bg-white p-[22px]">
                <div className="flex items-center justify-between gap-2">
                  <span role="img" aria-label={`${stars} out of 5 stars`} className="text-[15px] tracking-[2px] text-[#F59E0B]">{Array.from({ length: stars }, (_, k) => <span key={k} className="star" style={{ ["--i" as string]: k }}>★</span>)}</span>
                  {badge && (r.sourceLink
                    ? <a href={r.sourceLink} target="_blank" rel="noopener nofollow" className="inline-flex items-center gap-1 rounded-full bg-[#DCF8EA] px-2.5 py-1 text-xs font-bold text-mint-d no-underline"><Icon name="check" size={11} stroke={3} />{badge}</a>
                    : <span className="inline-flex items-center gap-1 rounded-full bg-[#DCF8EA] px-2.5 py-1 text-xs font-bold text-mint-d"><Icon name="check" size={11} stroke={3} />{badge}</span>)}
                </div>
                <blockquote className="desc m-0 flex-grow text-base font-medium leading-relaxed">“{String(r.quote).replace(/^“|”$/g, "")}”</blockquote>
                <figcaption className="mt-1 flex items-center gap-3 border-t border-line-3 pt-3.5 text-[13px] text-muted">
                  {pic ? <img src={pic} alt={name || role} loading="lazy" className={`h-10 w-10 shrink-0 rounded-full border border-line ${r.photoImage ? "object-cover" : "bg-white object-contain p-1"}`} />
                    : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold" style={{ background: av[i % 3][0], color: av[i % 3][1] }}>{initials(name || role)}</span>}
                  <span className="min-w-0"><strong className="block text-ink">{name || role}{r.country ? <span className="font-normal text-muted"> · {r.country}</span> : null}</strong>{name ? role : ""}{r.project ? <span className="block">{r.project}</span> : null}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Faq({ c, wa }: { c: C; wa: string }) {
  return (
    <section id="faq" className="bg-mist px-6 py-12">
      <div className="wrap flex flex-wrap items-start gap-x-12 gap-y-6">
        <div data-reveal className="flex min-w-0 flex-[1_1_300px] flex-col items-start gap-2.5 min-[900px]:sticky min-[900px]:top-24 min-[900px]:max-w-[360px]">
          <span className="eyebrow eyebrow-line">{c.eyebrow}</span>
          <h2 className="h2 m-0">{c.heading} <span className="hl">{c.highlight}</span></h2>
          <p className="desc m-0 text-base text-body">{c.intro} Ask on WhatsApp and an editor replies.</p>
          <a href={wa} target="_blank" rel="noopener" className="btn btn-mint mt-1 min-h-11 px-[18px] text-[15px]"><Icon name="wa" size={16} />Ask on WhatsApp</a>
        </div>
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-2">
          {(c.items as C[]).map((f, i) => (
            <details key={i} data-reveal style={delay(i)} className="faq group rounded-[14px] border border-line bg-white transition-shadow open:shadow-[0_10px_30px_rgba(76,52,140,0.08)]">
              <summary className="flex min-h-[54px] cursor-pointer list-none items-center justify-between gap-4 px-[18px] py-3.5 text-base font-semibold [&::-webkit-details-marker]:hidden">{f.q}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mist text-violet transition-transform duration-300 group-open:rotate-180"><Icon name="chevD" size={16} stroke={2.4} /></span></summary>
              <p className="desc m-0 px-[18px] pb-4 text-[15px] leading-[1.6] text-body">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Cta({ c, wa, booking }: { c: C; wa: string; booking: string }) {
  return (
    <section id="start" className="relative overflow-hidden px-6 py-12" style={{ background: "radial-gradient(50% 80% at 0% 100%, #FFE1EF 0%, rgba(255,225,239,0) 70%), radial-gradient(50% 80% at 100% 0%, #E9DFFF 0%, rgba(233,223,255,0) 70%), #FFFBF7" }}>
      <span aria-hidden className="blob -left-24 bottom-[-60px] h-[300px] w-[300px]" style={{ ["--c" as string]: "#FFD1E6" }} />
      <span aria-hidden className="blob right-[-80px] top-[-40px] h-[260px] w-[260px]" style={{ ["--c" as string]: "#E4D7FF", animationDelay: "-8s" }} />
      <div className="wrap relative flex flex-wrap items-center gap-x-14 gap-y-7">
        <div data-reveal className="flex min-w-0 flex-[1_1_420px] flex-col items-start gap-3.5">
          <span className="eyebrow eyebrow-line">{c.eyebrow}</span>
          <h2 className="m-0 font-display text-[clamp(32px,3.6vw,46px)] font-extrabold leading-[1.04] tracking-[-0.035em]">{c.heading} <span className="hl">{c.highlight}</span></h2>
          <p className="desc m-0 max-w-[460px] text-base text-body">{c.intro}</p>
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[15px] text-body">{(c.points as string[]).map((p) => <li key={p} className="flex gap-2"><Check size={18} />{p}</li>)}</ul>
          <div className="mt-1 flex flex-wrap gap-2.5">
            <a href={wa} target="_blank" rel="noopener" className="btn btn-mint min-h-12 px-[18px] text-[15px]"><Icon name="wa" size={16} />WhatsApp us</a>
            <a href={booking} {...(booking.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})} className="btn btn-soft min-h-12 px-[18px] text-[15px]"><Icon name="cal" size={16} stroke={2} style={{ color: "#7C3AED" }} />Book a 15-min call</a>
          </div>
        </div>
        <div data-reveal style={delay(2)} className="flex min-w-0 flex-[1_1_420px]"><LeadForm needs={c.needs} button={c.button} note={c.note} /></div>
      </div>
    </section>
  );
}
