"use client";
import { useState } from "react";
import { Field, SaveButton, Switch, TopBar } from "./ui";
import { saveSettings } from "@/app/admin/actions";

type S = Record<string, string | number>;
const HELP: Record<string, string> = {
  whatsappNumber: "Every WhatsApp button on the site opens a chat with this number.",
  whatsappMessage: "The message already typed in the chat when a visitor taps any WhatsApp button. They can change it before sending. Leave empty for a blank chat.",
  bookingUrl: "Where the Book a call buttons go. Paste your Calendly link, e.g. https://calendly.com/your-name/15min.",
  alertEmail: "New leads are emailed here (once email alerts are switched on).",
  sheetUrl: "Link to the Google Sheet where leads are copied. Only used as a shortcut for the team.",
  projects: "Shown in the hero and the stats row, e.g. 7,369+.",
  rating: "Your average client rating, shown as 5.0/5 etc.",
  turnaround: "How fast short videos come back, e.g. 24-48 hrs.",
  coverage: "When your team is online, e.g. 24/7.",
  carouselSeconds: "How many seconds each video carousel waits before sliding to the next video. 3 is a good choice.",
  seoTitle: "The home page title Google shows in search results.",
  seoDescription: "The short text Google shows under the home page title.",
  gaId: "Google Analytics measurement ID, starts with G-. Leave empty if you don't use it.",
  pixelId: "Meta (Facebook) Pixel ID, numbers only. Leave empty if you don't use it.",
  clarityId: "Microsoft Clarity project ID (Clarity > Settings > Overview). Turns on visit recordings and heatmaps. Leave empty to turn off.",
  mixpanelToken: "Mixpanel project token (Mixpanel > Settings > Project settings). Sends every visit and tap to Mixpanel for funnels and drop-off reports. Leave empty to turn off.",
  xmasPopup: "Turn on to show the Christmas free-edit popup 3 seconds after a visitor lands. People who close it see a small button in the corner instead. Leads from it show in Leads as Christmas popup.",
};

const GROUPS: { title: string; note?: string; fields: [key: string, label: string, hint?: string][] }[] = [
  { title: "Contact and booking", fields: [["whatsappNumber", "WhatsApp number", "With country code, e.g. +91 81550 70805"], ["whatsappMessage", "WhatsApp pre-written message", "Typed in the chat for the visitor"], ["bookingUrl", "Booking link", "Your Calendly link"], ["alertEmail", "Lead alert email"], ["sheetUrl", "Google Sheet link", "Opened from the dashboard. Rows are added by the server."]] },
  { title: "Numbers shown on the site", note: "These fill {projects}, {rating}, {turnaround} and {coverage} in section text. Use real numbers only.", fields: [["projects", "Projects delivered"], ["rating", "Average rating"], ["turnaround", "Turnaround"], ["coverage", "Hours covered"], ["carouselSeconds", "Carousel speed (seconds per slide)"]] },
  { title: "Home page SEO", fields: [["seoTitle", "SEO title", "Aim for 50-60 characters"], ["seoDescription", "SEO description", "Aim for 140-155 characters"]] },
  { title: "Christmas popup", fields: [["xmasPopup", "Show Christmas popup", "On or off"]] },
  { title: "Tracking", fields: [["gaId", "Google Analytics ID", "Starts with G-"], ["pixelId", "Meta Pixel ID", "Numbers only"], ["clarityId", "Microsoft Clarity ID", "Letters and numbers"], ["mixpanelToken", "Mixpanel token", "From Mixpanel project settings"]] },
];

export default function SettingsForm({ initial, top }: { initial: S; top?: React.ReactNode }) {
  const [v, setV] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const set = (k: string, x: string) => { setV({ ...v, [k]: k === "carouselSeconds" ? Math.max(2, Number(x) || 3) : x }); setState("idle"); };
  async function save(e: React.FormEvent) {
    e.preventDefault(); setState("saving");
    try { const keys = GROUPS.flatMap((g) => g.fields.map((f) => f[0])); await saveSettings(Object.fromEntries(keys.map((k) => [k, v[k]]))); setState("saved"); } catch { setState("error"); }
  }
  return (
    <form onSubmit={save}>
      <TopBar title="Settings" crumb="Settings" sub="Contact details, numbers and tracking used across the site." help={<>Change a box, then press <b>Save changes</b> at the top. Changes show on the site within a minute.</>}><SaveButton state={state} /></TopBar>
      {top}
      <div className="grid gap-[18px] min-[1000px]:grid-cols-2">
        {GROUPS.map((g) => (
          <section key={g.title} className="card flex flex-col gap-3.5 p-5">
            <h2 className="m-0 font-display font-extrabold text-lg tracking-[-0.02em]">{g.title}</h2>
            {g.note && <p className="m-0 rounded-xl bg-mist px-3 py-2.5 text-[13px] text-body">{g.note}</p>}
            {g.fields.map(([k, label, hint]) => (
              <Field key={k} label={label} id={`s-${k}`} help={HELP[k]} hint={k === "seoTitle" || k === "seoDescription" ? `${hint} · now ${String(v[k] ?? "").length}` : hint}>
                {k === "xmasPopup" ? <div className="flex items-center justify-between rounded-xl bg-mist px-3 py-1"><span className="text-sm font-semibold">{v[k] === "off" ? "Off" : "On"}</span><Switch on={v[k] !== "off"} onChange={(x) => set(k, x ? "on" : "off")} label="Show Christmas popup" /></div>
                  : k === "seoDescription" ? <textarea id={`s-${k}`} rows={3} value={String(v[k] ?? "")} onChange={(e) => set(k, e.target.value)} className="field" />
                  : <input id={`s-${k}`} type={k === "carouselSeconds" ? "number" : k === "alertEmail" ? "email" : "text"} min={k === "carouselSeconds" ? 2 : undefined} value={String(v[k] ?? "")} onChange={(e) => set(k, e.target.value)} className="field" />}
              </Field>
            ))}
          </section>
        ))}
        <section className="card flex flex-col gap-2 p-5 min-[1000px]:col-span-2">
          <h2 className="m-0 font-display font-extrabold text-lg tracking-[-0.02em]">Keys and passwords</h2>
          <p className="m-0 text-sm text-body">API keys (Resend, CallMeBot, Google) and the admin password live in the server&apos;s .env file, not here, so they never show in the browser.</p>
        </section>
      </div>
    </form>
  );
}
