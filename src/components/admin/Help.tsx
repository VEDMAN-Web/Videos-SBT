"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

/** Small (i) button that opens a plain-English tip. Click again, press Esc or click outside to close. */
export default function Help({ title, children, side = "right" }: { title: string; children: React.ReactNode; side?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const box = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);
  // keep the tip fully on screen (phones): nudge it left or right by however much it sticks out
  useLayoutEffect(() => {
    if (!open || !box.current) { setShift(0); return; }
    const r = box.current.getBoundingClientRect(), m = 12, vw = document.documentElement.clientWidth;
    setShift(r.right > vw - m ? vw - m - r.right : r.left < m ? m - r.left : 0);
  }, [open]);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close); document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);
  return (
    <span ref={ref} className="relative inline-flex align-middle">
      <button type="button" aria-label={`Help: ${title}`} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
        className={`relative inline-flex h-6 w-6 items-center before:absolute before:-inset-2.5 before:content-[''] justify-center rounded-full border text-[12px] font-bold italic leading-none transition-colors ${open ? "border-violet bg-violet text-white" : "border-[#D9CEF5] bg-white text-violet hover:bg-[#F5F0FF]"}`}>i</button>
      {open && (
        <span ref={box} id={id} role="dialog" aria-label={title} style={{ transform: `translateX(${shift}px)` }}
          className={`absolute top-8 z-50 w-[min(300px,calc(100vw-24px))] rounded-2xl border border-line bg-white p-4 text-left text-[13px] font-normal not-italic leading-relaxed text-body shadow-[0_18px_40px_rgba(76,52,140,0.18)] ${side === "right" ? "left-0" : "right-0"}`}>
          <strong className="mb-1 block text-sm text-ink">{title}</strong>
          {children}
        </span>
      )}
    </span>
  );
}
