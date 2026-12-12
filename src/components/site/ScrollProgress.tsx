"use client";
import { useEffect, useRef } from "react";

/** Thin gradient bar at the very top that fills as you scroll down the page. */
export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  return <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]"><div ref={bar} className="progress-bar h-full bg-[linear-gradient(90deg,#8b5cf6,#ec4899,#fb923c)]" style={{ transform: "scaleX(0)" }} /></div>;
}
