"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/track";

const label = (a: HTMLElement) => (a.getAttribute("aria-label") || a.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60);
const where = (a: HTMLElement) => a.closest("section[id],header,footer,[role=dialog]")?.getAttribute("id") || a.closest("header,footer,[role=dialog]")?.tagName.toLowerCase() || "page";

/** Site-wide tracking: page views on every page change, WhatsApp / booking / email clicks, scroll depth, pricing views. */
export default function Track({ mixpanelToken = "" }: { mixpanelToken?: string }) {
  const path = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (!mixpanelToken) return;
    import("mixpanel-browser").then(({ default: mp }) => {
      mp.init(mixpanelToken, { autocapture: true, track_pageview: "url-with-path", persistence: "localStorage", record_sessions_percent: 20, ignore_dnt: false });
      (window as unknown as { __mp?: unknown }).__mp = mp;
    }).catch(() => {});
  }, [mixpanelToken]);

  useEffect(() => {
    if (first.current) { first.current = false; return; } // the pixel base code already sent the first PageView
    track("PageView");
  }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.href, info = { content_name: label(a), content_category: where(a) };
      if (/wa\.me|whatsapp\.com/i.test(href)) track("Contact", { ...info, method: "whatsapp" });
      else if (/calendly\.com/i.test(href)) track("Schedule", info);
      else if (/^mailto:/i.test(href)) track("Contact", { ...info, method: "email" });
      else if (/^tel:/i.test(href)) track("Contact", { ...info, method: "phone" });
    };
    const onToggle = (e: Event) => { const d = e.target as HTMLDetailsElement; if (d.tagName === "DETAILS" && d.open && d.closest("#pricing")) track("ViewOtherPlans"); };
    document.addEventListener("click", onClick, true);
    document.addEventListener("toggle", onToggle, true);
    return () => { document.removeEventListener("click", onClick, true); document.removeEventListener("toggle", onToggle, true); };
  }, []);

  useEffect(() => {
    const sent = new Set<number>();
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (max <= 0) return;
      const pct = (scrollY / max) * 100;
      for (const p of [50, 90]) if (pct >= p && !sent.has(p)) { sent.add(p); track("ScrollDepth", { percent: p, page: location.pathname }); }
    };
    let seenPricing = false;
    const pricing = document.getElementById("pricing");
    const io = pricing ? new IntersectionObserver(([en]) => { if (en.isIntersecting && !seenPricing) { seenPricing = true; track("ViewPricing"); } }, { threshold: 0.3 }) : null;
    if (pricing) io!.observe(pricing);
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); io?.disconnect(); };
  }, [path]);

  return null;
}
