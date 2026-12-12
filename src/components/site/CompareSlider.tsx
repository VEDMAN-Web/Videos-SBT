"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";

type C = Record<string, any>;

/** Drag the handle to wipe between the raw clip and the edited clip. Shows a little demo swipe the first time it scrolls into view. */
export default function CompareSlider({ c }: { c: C }) {
  const [pos, setPos] = useState(50);
  const [touched, setTouched] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const keys = [50, 22, 78, 50], start = performance.now(), dur = 2200;
      const tick = (t: number) => {
        if (touchedRef.current) return;
        const k = Math.min(1, (t - start) / dur) * (keys.length - 1), i = Math.min(keys.length - 2, Math.floor(k)), f = k - i;
        const e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        setPos(keys[i] + (keys[i + 1] - keys[i]) * e);
        if (k < keys.length - 1) requestAnimationFrame(tick);
      };
      setTimeout(() => requestAnimationFrame(tick), 500);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const touchedRef = useRef(false);
  const user = (v: number) => { touchedRef.current = true; setTouched(true); setPos(v); };

  return (
    <div className="flex flex-col gap-3">
      <div ref={box} className="group relative aspect-[16/9] select-none overflow-hidden rounded-[20px] bg-[#EDE6FF] shadow-[0_24px_60px_rgba(76,52,140,0.18)] min-[900px]:aspect-[2.6/1]">
        <img src={c.image} alt="Same clip, edited with captions and colour" loading="lazy" className="absolute inset-0 h-full w-full object-cover [filter:saturate(1.15)_contrast(1.05)]" />
        <span className="absolute bottom-[8%] right-[6%] max-w-[46%] text-right text-[clamp(14px,2vw,24px)] font-extrabold leading-[1.2] text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.6)]">{c.caption} <span className="bg-[#FDE047] px-[5px] text-ink [text-shadow:none]">{c.captionHighlight}</span></span>
        <span className="absolute right-3 top-3 flex items-center gap-1.5">
          <span className="hidden items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold min-[560px]:inline-flex"><Icon name="play" size={10} style={{ color: "#EC4899" }} />{c.afterViews}</span>
          <span className="rounded-full bg-ink px-3 py-1 text-[13px] font-bold text-white">{c.afterLabel}</span>
        </span>
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img src={c.image} alt="Unedited talking-head clip" loading="lazy" className="absolute inset-0 h-full w-full object-cover [filter:grayscale(0.75)_contrast(0.85)_brightness(0.92)]" />
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[13px] font-bold">{c.beforeLabel}</span>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white shadow-[0_0_18px_rgba(0,0,0,0.35)]" style={{ left: `${pos}%` }}>
          <span className={`absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-0.5 rounded-full bg-white text-ink shadow-[0_8px_24px_rgba(0,0,0,0.25)] transition-transform group-hover:scale-110 ${touched ? "" : "play-pulse"}`}><Icon name="chevL" size={15} stroke={2.6} /><Icon name="chevR" size={15} stroke={2.6} /></span>
        </div>
        <input type="range" min={0} max={100} step={0.5} value={pos} onChange={(e) => user(Number(e.target.value))} aria-label="Drag to compare the raw clip with the edited clip" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
      </div>
      <div className="grid gap-x-6 gap-y-2 text-sm min-[700px]:grid-cols-2">
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-muted"><strong className="text-ink">Before:</strong>{(c.beforeNotes as string[]).map((n, i) => <span key={i}>{n}</span>)}</div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-body min-[700px]:justify-end"><strong className="text-ink">After:</strong>{(c.afterNotes as string[]).map((n, i) => <span key={i}>{n}</span>)}</div>
      </div>
    </div>
  );
}
