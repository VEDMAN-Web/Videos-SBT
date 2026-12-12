import { NextResponse } from "next/server";
import { z } from "zod";
import { db, hasDb } from "@/lib/db";
import { Lead } from "@/lib/models";
import { getSettings } from "@/lib/content";
import { emailAlert, sheetAppend, whatsappAlert } from "@/lib/alerts";

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200),
  whatsapp: z.string().trim().max(40).optional().default(""),
  need: z.string().trim().max(100).optional().default(""),
  footageLink: z.string().trim().max(500).optional().default(""),
  source: z.string().trim().max(50).optional().default("Free edit form"),
  company: z.string().optional(), // honeypot
});

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  list.push(now); hits.set(ip, list);
  return list.length > 5;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (limited(ip)) return NextResponse.json({ error: "Too many requests. Please try WhatsApp instead." }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Please add your name and a valid email." }, { status: 400 });
  const { company, ...lead } = parsed.data;
  if (company) return NextResponse.json({ ok: true }); // bot
  if (lead.footageLink && !/^https?:\/\//i.test(lead.footageLink)) lead.footageLink = "";

  const s = await getSettings();
  const events: { at: Date; text: string }[] = [{ at: new Date(), text: `Sent from ${lead.source}` }];
  const results = await Promise.allSettled([emailAlert(lead, s.alertEmail), whatsappAlert(lead), sheetAppend(lead)]);
  ["Email alert", "WhatsApp alert", "Google Sheet"].forEach((label, i) => {
    const r = results[i];
    events.push({ at: new Date(), text: r.status === "fulfilled" ? `${label}: ${r.value}` : `${label}: failed` });
    if (r.status === "rejected") console.error(`[leads] ${label} failed:`, r.reason);
  });
  if (hasDb()) {
    try { await db(); await Lead.create({ ...lead, events }); } catch (e) { console.error("[leads] save failed", e); return NextResponse.json({ error: "Could not save. Please try WhatsApp." }, { status: 500 }); }
  }
  return NextResponse.json({ ok: true });
}
