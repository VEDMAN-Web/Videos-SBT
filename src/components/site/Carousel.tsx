"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";

/**
 * Infinite carousel: shows `k` items (k per breakpoint), slides one card per step,
 * loops forever and auto-advances every `seconds`. Pauses on hover/focus and when the tab is hidden.
 */
export default function Carousel({ children, seconds = 3, kDesktop, kMobile, label, arrowTop = "38%" }: { children: React.ReactNode[]; seconds?: number; kDesktop: number; kMobile: number; label: string; arrowTop?: string }) {
  const n = children.length;
  const [off, setOff] = useState(0);
  const [shift, setShift] = useState(0);
  const [anim, setAnim] = useState(false);
  const busy = useRef(false);
  const paused = useRef(false);

  const step = useCallback((dir: 1 | -1) => {
    if (busy.current || n < 2) return;
    busy.current = true;
    if (dir > 0) {
      setAnim(true); setShift(1);
      setTimeout(() => { setAnim(false); setShift(0); setOff((o) => (o + 1) % n); busy.current = false; }, 470);
    } else {
      setAnim(false); setOff((o) => (o - 1 + n) % n); setShift(1);
      requestAnimationFrame(() => requestAnimationFrame(() => { setAnim(true); setShift(0); setTimeout(() => { busy.current = false; }, 470); }));
    }
  }, [n]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setInterval(() => { if (!paused.current && !document.hidden) step(1); }, Math.max(2, seconds) * 1000);
    return () => clearInterval(t);
  }, [seconds, step]);

  const btn = "absolute z-[2] flex h-[46px] w-[46px] items-center justify-center rounded-full border border-line-2 bg-white text-ink shadow-[0_10px_24px_rgba(76,52,140,0.18)] transition-colors hover:bg-ink hover:text-white";
  return (
    <div className="relative" style={{ ["--k" as string]: kMobile } as React.CSSProperties}
      onMouseEnter={() => (paused.current = true)} onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)} onBlur={() => (paused.current = false)}>
      <style>{`@media (min-width: 900px){[data-car="${label}"]{--k:${kDesktop} !important}}`}</style>
      <button type="button" aria-label={`Previous ${label}`} onClick={() => step(-1)} className={`${btn} -left-4`} style={{ top: arrowTop }}><Icon name="chevL" size={20} stroke={2.4} /></button>
      <button type="button" aria-label={`Next ${label}`} onClick={() => step(1)} className={`${btn} -right-4`} style={{ top: arrowTop }}><Icon name="chevR" size={20} stroke={2.4} /></button>
      <div className="overflow-hidden" aria-roledescription="carousel" aria-label={label}>
        <div data-car={label} className="flex gap-3.5" style={{ ["--k" as string]: kMobile, transform: `translateX(calc(${-shift} * (100% + 14px) / var(--k)))`, transition: anim ? "transform 460ms cubic-bezier(.2,.7,.2,1)" : "none" } as React.CSSProperties}>
          {children.map((c, i) => (
            <div key={i} style={{ order: (i - off + n) % n, flex: "0 0 calc((100% - (var(--k) - 1) * 14px) / var(--k))", minWidth: 0 }}>{c}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
