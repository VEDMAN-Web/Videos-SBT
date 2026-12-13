/** Sends one event to the Meta Pixel and Google Analytics, if they are on the page. Never throws. */
type Data = Record<string, string | number | undefined>;
const STANDARD = new Set(["PageView", "ViewContent", "Lead", "Contact", "Schedule", "InitiateCheckout", "Search", "SubmitApplication"]);

export function track(event: string, data: Data = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { fbq?: (...a: unknown[]) => void; gtag?: (...a: unknown[]) => void };
  try { w.fbq?.(STANDARD.has(event) ? "track" : "trackCustom", event, data); } catch {}
  try { w.gtag?.("event", event === "Lead" ? "generate_lead" : event.replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase(), data); } catch {}
}

/** After a form is sent: give Meta the visitor's email and phone (Meta hashes them in the browser) so ads can match the lead, then send Lead. */
export function trackLead(source: string, d: { email?: string; whatsapp?: string; name?: string; need?: string }) {
  const w = window as unknown as { fbq?: (...a: unknown[]) => void; __sbvPixel?: string };
  try {
    if (w.fbq && w.__sbvPixel) {
      const ph = (d.whatsapp || "").replace(/\D/g, "");
      const fn = (d.name || "").trim().split(/\s+/)[0]?.toLowerCase();
      w.fbq("init", w.__sbvPixel, { ...(d.email ? { em: d.email.trim().toLowerCase() } : {}), ...(ph.length >= 8 ? { ph } : {}), ...(fn ? { fn } : {}) });
    }
  } catch {}
  track("Lead", { content_name: source, content_category: d.need || "" });
}
