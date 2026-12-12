"use client";
import { useState } from "react";
import { Field, SaveButton, TopBar } from "./ui";
import { saveSettings } from "@/app/admin/actions";

type S = Record<string, string | number>;
const GROUPS: { title: string; note?: string; fields: [key: string, label: string, hint?: string][] }[] = [
  { title: "Contact and booking", fields: [["whatsappNumber", "WhatsApp number", "With country code, e.g. +91 81550 70805"], ["bookingUrl", "Booking link", "Your Calendly link"], ["alertEmail", "Lead alert email"], ["sheetUrl", "Google Sheet link", "Opened from the dashboard. Rows are added by the server."]] },
  { title: "Numbers shown on the site", note: "These fill {projects}, {rating}, {turnaround} and {coverage} in section text. Use real numbers only.", fields: [["projects", "Projects delivered"], ["rating", "Average rating"], ["turnaround", "Turnaround"], ["coverage", "Hours covered"], ["carouselSeconds", "Carousel speed (seconds per slide)"]] },
  { title: "Home page SEO", fields: [["seoTitle", "SEO title", "Aim for 50-60 characters"], ["seoDescription", "SEO description", "Aim for 140-155 characters"]] },
  { title: "Tracking", fields: [["gaId", "Google Analytics ID", "Starts with G-"], ["pixelId", "Meta Pixel ID", "Numbers only"]] },
];

export default function SettingsForm({ initial }: { initial: S }) {
  const [v, setV] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const set = (k: string, x: string) => { setV({ ...v, [k]: k === "carouselSeconds" ? Math.max(2, Number(x) || 3) : x }); setState("idle"); };
  async function save(e: React.FormEvent) {
    e.preventDefault(); setState("saving");
    try { await saveSettings(v); setState("saved"); } catch { setState("error"); }
  }
  return (
    <form onSubmit={save}>
      <TopBar title="Settings" crumb="Settings" sub="Contact details, numbers and tracking used across the site."><SaveButton state={state} /></TopBar>
      <div className="grid gap-[18px] min-[1000px]:grid-cols-2">
        {GROUPS.map((g) => (
          <section key={g.title} className="card flex flex-col gap-3.5 p-5">
            <h2 className="m-0 font-display font-extrabold text-lg tracking-[-0.02em]">{g.title}</h2>
            {g.note && <p className="m-0 rounded-xl bg-mist px-3 py-2.5 text-[13px] text-body">{g.note}</p>}
            {g.fields.map(([k, label, hint]) => (
              <Field key={k} label={label} id={`s-${k}`} hint={k === "seoTitle" || k === "seoDescription" ? `${hint} · now ${String(v[k] ?? "").length}` : hint}>
                {k === "seoDescription" ? <textarea id={`s-${k}`} rows={3} value={String(v[k] ?? "")} onChange={(e) => set(k, e.target.value)} className="field" />
                  : <input id={`s-${k}`} type={k === "carouselSeconds" ? "number" : k === "alertEmail" ? "email" : "text"} min={k === "carouselSeconds" ? 2 : undefined} value={String(v[k] ?? "")} onChange={(e) => set(k, e.target.value)} className="field" />}
              </Field>
            ))}
          </section>
        ))}
        <section className="card flex flex-col gap-2 p-5 min-[1000px]:col-span-2">
          <h2 className="m-0 font-display font-extrabold text-lg tracking-[-0.02em]">Keys and passwords</h2>
          <p className="m-0 text-sm text-body">API keys (Bunny, Resend, CallMeBot, Google) and the admin password live in the server&apos;s .env file, not here, so they never show in the browser.</p>
        </section>
      </div>
    </form>
  );
}
