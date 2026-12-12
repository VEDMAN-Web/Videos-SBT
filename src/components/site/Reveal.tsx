"use client";
import { useEffect } from "react";

/** Fades elements marked data-reveal into view as they scroll in, and counts up numbers marked data-count. */
export default function Reveal() {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.animReady = "1";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = (el: Element) => { el.classList.add("is-in"); el.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp); };
    if (reduce || !("IntersectionObserver" in window)) {
      root.classList.remove("js");
      return;
    }
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    const scan = (node: ParentNode) => node.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
    scan(document);
    // Pick up content added later (page changes, filters, pop-ups)
    const mo = new MutationObserver((muts) => {
      for (const m of muts) m.addedNodes.forEach((n) => {
        if (!(n instanceof Element)) return;
        if (n.matches("[data-reveal]:not(.is-in)")) io.observe(n);
        scan(n);
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // Gentle 3D tilt on [data-tilt] elements, mouse only
    let last: HTMLElement | null = null;
    const reset = (el: HTMLElement | null) => { if (el) el.style.transform = ""; };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = (e.target as Element)?.closest?.("[data-tilt]") as HTMLElement | null;
      if (el !== last) { reset(last); last = el; }
      if (!el) return;
      const r = el.getBoundingClientRect(), max = Number(el.dataset.tilt) || 6;
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
    };
    const onLeave = () => { reset(last); last = null; };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => { io.disconnect(); mo.disconnect(); document.removeEventListener("pointermove", onMove); document.documentElement.removeEventListener("pointerleave", onLeave); };
  }, []);
  return null;
}

function countUp(el: HTMLElement) {
  const text = el.textContent || "";
  const m = text.match(/\d[\d,]*(\.\d+)?/);
  if (!m || el.dataset.counted) return;
  el.dataset.counted = "1";
  const target = parseFloat(m[0].replace(/,/g, ""));
  const decimals = m[1] ? m[1].length - 1 : 0;
  const pre = text.slice(0, m.index), post = text.slice((m.index || 0) + m[0].length);
  const start = performance.now(), dur = 1300;
  const frame = (t: number) => {
    const k = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = pre + (target * e).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + post;
    if (k < 1) requestAnimationFrame(frame); else el.textContent = text;
  };
  requestAnimationFrame(frame);
}
