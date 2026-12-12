"use client";
import { useState } from "react";

export default function LeadForm({ needs, button, note }: { needs: string[]; button: string; note: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending"); setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, source: "Free edit form" }) });
    if (res.ok) { setState("done"); (window as any).fbq?.("track", "Lead"); (window as any).gtag?.("event", "generate_lead"); }
    else { setState("error"); setError((await res.json().catch(() => ({})))?.error || "Something went wrong. Please try WhatsApp instead."); }
  }
  if (state === "done") {
    return (
      <div role="status" className="flex min-w-0 flex-[1_1_440px] flex-col items-start gap-3 rounded-[22px] border border-white bg-white/90 p-8 shadow-[0_24px_60px_rgba(76,52,140,0.14)]">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-mint text-2xl text-green">✓</span>
        <h3 className="m-0 font-display text-[26px] font-bold tracking-[-0.02em]">Got it. Your editor is on it.</h3>
        <p className="m-0 text-body">We'll reply on WhatsApp or email within a few hours of your US workday.</p>
      </div>
    );
  }
  const inp = "min-h-[46px] rounded-xl border border-line-2 bg-white px-3.5 text-ink";
  const lbl = "text-[13px] font-semibold text-body";
  return (
    <form onSubmit={submit} className="flex min-w-0 flex-[1_1_440px] flex-col gap-3.5 rounded-[22px] border border-white bg-white/90 p-6 shadow-[0_24px_60px_rgba(76,52,140,0.14)] backdrop-blur-md">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3.5">
        <div className="flex flex-col gap-1.5"><label htmlFor="f-name" className={lbl}>Your name</label><input id="f-name" name="name" required maxLength={100} autoComplete="name" className={inp} /></div>
        <div className="flex flex-col gap-1.5"><label htmlFor="f-email" className={lbl}>Email</label><input id="f-email" name="email" type="email" required maxLength={200} autoComplete="email" className={inp} /></div>
        <div className="flex flex-col gap-1.5"><label htmlFor="f-wa" className={lbl}>WhatsApp <span className="font-normal text-muted">(optional)</span></label><input id="f-wa" name="whatsapp" type="tel" maxLength={40} autoComplete="tel" className={inp} /></div>
        <div className="flex flex-col gap-1.5"><label htmlFor="f-need" className={lbl}>What do you need?</label><select id="f-need" name="need" className={inp}>{needs.map((n) => <option key={n}>{n}</option>)}</select></div>
      </div>
      <div className="flex flex-col gap-1.5"><label htmlFor="f-link" className={lbl}>Footage link <span className="font-normal text-muted">(optional)</span></label><input id="f-link" name="footageLink" type="url" maxLength={500} placeholder="Google Drive, Dropbox or WeTransfer" className={inp} /></div>
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      {state === "error" && <p role="alert" className="m-0 rounded-xl bg-[#FFE1EF] px-3 py-2 text-sm text-pink-d">{error}</p>}
      <button type="submit" disabled={state === "sending"} className="btn btn-dark min-h-[52px] text-base disabled:opacity-70">{state === "sending" ? "Sending…" : button}</button>
      <p className="m-0 text-[13px] text-muted">{note}</p>
    </form>
  );
}
