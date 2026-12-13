"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import FreeEditForm from "./FreeEditForm";
import { track } from "@/lib/track";

/**
 * Every "Get my free edit" link on the site points to /#start. Instead of scrolling to the bottom,
 * those clicks open this form: a bottom sheet on phones, a centred box on bigger screens.
 * Also draws the sticky [Get my free edit] [WhatsApp] bar on phones.
 */
export default function FreeEditDialog({ wa }: { wa: string }) {
  const [source, setSource] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || !/#start$/.test(a.getAttribute("href") || "")) return;
      e.preventDefault();
      last.current = a;
      const src = a.dataset.source || "Free edit popup";
      setSource(src);
      track("OpenFreeEditForm", { content_name: src });
    };
    // capture phase: runs before Next.js links, so they don't scroll away first
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (source === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !box.current) return;
      const els = [...box.current.querySelectorAll<HTMLElement>("button, input, a[href]")].filter((x) => !x.hasAttribute("disabled") && x.tabIndex !== -1);
      if (!els.length) return;
      if (e.shiftKey && document.activeElement === els[0]) { e.preventDefault(); els[els.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === els[els.length - 1]) { e.preventDefault(); els[0].focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [source]);

  function close() { setSource(null); last.current?.focus?.({ preventScroll: true }); }

  return (
    <>
      <div className="mobile-bar fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-line bg-white/95 px-3 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-8px_24px_rgba(22,17,43,0.08)] backdrop-blur min-[760px]:hidden">
        <a href="/#start" data-source="Mobile bar" className="sheen btn btn-dark min-h-12 flex-[1.4] text-[15px]">Get my free edit</a>
        <a href={wa} target="_blank" rel="noopener" className="btn btn-mint min-h-12 flex-1 text-[15px]"><Icon name="wa" size={17} />WhatsApp</a>
      </div>
      {source !== null && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center min-[640px]:items-center min-[640px]:p-6">
          <div className="fade-in absolute inset-0 bg-[rgba(14,10,30,0.6)]" onClick={close} />
          <div ref={box} role="dialog" aria-modal="true" aria-labelledby="fe-title" tabIndex={-1} className="sheet-in relative max-h-[92dvh] w-full max-w-[560px] overflow-y-auto rounded-t-[24px] bg-cream p-5 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-[0_-10px_40px_rgba(0,0,0,0.25)] outline-none min-[640px]:rounded-[24px] min-[640px]:p-7">
            <span aria-hidden className="mx-auto mb-3 block h-1.5 w-10 rounded-full bg-line-2 min-[640px]:hidden" />
            <button type="button" aria-label="Close" onClick={close} className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-[0_4px_14px_rgba(0,0,0,0.12)]"><Icon name="x" size={18} stroke={2.4} /></button>
            <h2 id="fe-title" className="m-0 pr-12 font-display text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em]">Get your first edit free</h2>
            <p className="mb-4 mt-1.5 text-[15px] text-body">Send one clip. We edit it free, no card needed.</p>
            <FreeEditForm source={source} wa={wa} compact />
          </div>
        </div>
      )}
    </>
  );
}
