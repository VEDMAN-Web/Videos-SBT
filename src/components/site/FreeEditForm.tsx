"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { track, trackLead } from "@/lib/track";

const COLORS = ["#8B5CF6", "#EC4899", "#FB923C", "#10B981", "#FDE047", "#60A5FA"];
const CONFETTI = Array.from({ length: 28 }, (_, k) => {
  const a = (k / 28) * Math.PI * 2, d = 70 + ((k * 37) % 90);
  return { x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d - 30), r: (k * 67) % 360, c: COLORS[k % COLORS.length], d: (k % 5) * 30 };
});
const SAVED = "sbv-contact"; // the visitor's own name/email/WhatsApp, kept only in their browser to fill the form next time

/** The one free-edit form: name, email, WhatsApp (optional), footage link (optional). Used in the pop-up and at the bottom of the home page. */
export default function FreeEditForm({ source, button = "Get my free edit", note = "No card needed. We never share your details.", wa, compact = false }:
  { source: string; button?: string; note?: string; wa: string; compact?: boolean }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<{ name?: string; email?: string; whatsapp?: string }>({});
  const started = useRef(false);
  useEffect(() => { try { setSaved(JSON.parse(localStorage.getItem(SAVED) || "{}")); } catch {} }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending"); setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, source }) }).catch(() => null);
    if (res?.ok) {
      setState("done");
      try { localStorage.setItem(SAVED, JSON.stringify({ name: data.name, email: data.email, whatsapp: data.whatsapp })); } catch {}
      trackLead(source, data);
    } else { setState("error"); setError((await res?.json().catch(() => ({})))?.error || "Something went wrong. Please try WhatsApp instead."); }
  }

  if (state === "done") {
    return (
      <div role="status" className="modal-in relative flex flex-col items-start gap-3">
        <span aria-hidden className="pointer-events-none absolute left-6 top-6">
          {CONFETTI.map((p, k) => <span key={k} className="absolute h-2.5 w-1.5 rounded-sm" style={{ background: p.c, ["--x" as string]: `${p.x}px`, ["--y" as string]: `${p.y}px`, ["--r" as string]: `${p.r}deg`, animation: `confetti 1100ms cubic-bezier(.2,.7,.3,1) ${p.d}ms both` }} />)}
        </span>
        <span className="pop-in flex h-12 w-12 items-center justify-center rounded-full bg-mint text-2xl text-green">✓</span>
        <h3 className="m-0 font-display text-[26px] font-bold tracking-[-0.02em]">Got it! An editor will reply soon.</h3>
        <p className="m-0 text-body">Want it faster? Message us on WhatsApp.</p>
        <a href={wa} target="_blank" rel="noopener" className="btn btn-mint min-h-12 px-5 text-[15px]"><Icon name="wa" size={17} />WhatsApp us</a>
      </div>
    );
  }
  const inp = "min-h-12 w-full rounded-xl border border-line-2 bg-white px-3.5 text-base text-ink";
  const lbl = "flex flex-col gap-1.5 text-[13px] font-semibold text-body";
  const opt = <span className="font-normal text-muted">(optional)</span>;
  return (
    <form onSubmit={submit} onFocusCapture={() => { if (!started.current) { started.current = true; track("LeadFormStart", { content_name: source }); } }} className="flex flex-col gap-3">
      <div className={`grid gap-3 ${compact ? "grid-cols-1 min-[560px]:grid-cols-2" : "grid-cols-[repeat(auto-fit,minmax(180px,1fr))]"}`}>
        <label className={lbl}>Your name<input name="name" required maxLength={100} autoComplete="name" defaultValue={saved.name} key={`n${saved.name}`} className={inp} /></label>
        <label className={lbl}>Email<input name="email" type="email" required maxLength={200} autoComplete="email" inputMode="email" defaultValue={saved.email} key={`e${saved.email}`} className={inp} /></label>
      </div>
      <label className={lbl}><span>WhatsApp {opt}</span><input name="whatsapp" type="tel" maxLength={40} autoComplete="tel" inputMode="tel" placeholder="With country code" defaultValue={saved.whatsapp} key={`w${saved.whatsapp}`} className={inp} /></label>
      <label className={lbl}><span>Footage link {opt}</span><input name="footageLink" type="url" maxLength={500} inputMode="url" placeholder="Google Drive, Dropbox or WeTransfer" className={inp} /></label>
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      {state === "error" && <p role="alert" className="m-0 rounded-xl bg-[#FFE1EF] px-3 py-2 text-sm text-pink-d">{error}</p>}
      <button type="submit" disabled={state === "sending"} className="sheen btn btn-dark min-h-[52px] text-base disabled:opacity-70">{state === "sending" ? "Sending…" : button}</button>
      <p className="m-0 text-[13px] text-muted">{note}</p>
    </form>
  );
}
