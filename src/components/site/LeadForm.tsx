"use client";
import { track, trackLead } from "@/lib/track";
import { useRef, useState } from "react";

const COLORS = ["#8B5CF6", "#EC4899", "#FB923C", "#10B981", "#FDE047", "#60A5FA"];
const CONFETTI = Array.from({ length: 28 }, (_, k) => {
  const a = (k / 28) * Math.PI * 2, d = 70 + ((k * 37) % 90);
  return { x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d - 30), r: (k * 67) % 360, c: COLORS[k % COLORS.length], d: (k % 5) * 30 };
});

export default function LeadForm({ needs, button, note }: { needs: string[]; button: string; note: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const started = useRef(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending"); setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, source: "Free edit form" }) });
    if (res.ok) { setState("done"); trackLead("Free edit form", data as Record<string, string>); }
    else { setState("error"); setError((await res.json().catch(() => ({})))?.error || "Something went wrong. Please try WhatsApp instead."); }
  }
  if (state === "done") {
    return (
      <div role="status" className="modal-in relative flex min-w-0 flex-[1_1_440px] flex-col items-start gap-3 rounded-[22px] border border-white bg-white/90 p-8 shadow-[0_24px_60px_rgba(76,52,140,0.14)]">
        <span aria-hidden className="pointer-events-none absolute left-14 top-14">
          {CONFETTI.map((p, k) => <span key={k} className="absolute h-2.5 w-1.5 rounded-sm" style={{ background: p.c, ["--x" as string]: `${p.x}px`, ["--y" as string]: `${p.y}px`, ["--r" as string]: `${p.r}deg`, animation: `confetti 1100ms cubic-bezier(.2,.7,.3,1) ${p.d}ms both` }} />)}
        </span>
        <span className="pop-in flex h-12 w-12 items-center justify-center rounded-full bg-mint text-2xl text-green">✓</span>
        <h3 className="m-0 font-display text-[26px] font-bold tracking-[-0.02em]">Got it. Your editor is on it.</h3>
        <p className="m-0 text-body">We'll reply on WhatsApp or email within a few hours. Our team works 24/7.</p>
      </div>
    );
  }
  const inp = "min-h-[46px] rounded-xl border border-line-2 bg-white px-3.5 text-ink";
  const lbl = "text-[13px] font-semibold text-body";
  return (
    <form onSubmit={submit} onFocusCapture={() => { if (!started.current) { started.current = true; track("LeadFormStart", { content_name: "Free edit form" }); } }} className="flex min-w-0 flex-[1_1_440px] flex-col gap-3.5 rounded-[22px] border border-white bg-white/90 p-6 shadow-[0_24px_60px_rgba(76,52,140,0.14)]">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3.5">
        <div className="flex flex-col gap-1.5"><label htmlFor="f-name" className={lbl}>Your name</label><input id="f-name" name="name" required maxLength={100} autoComplete="name" className={inp} /></div>
        <div className="flex flex-col gap-1.5"><label htmlFor="f-email" className={lbl}>Email</label><input id="f-email" name="email" type="email" required maxLength={200} autoComplete="email" className={inp} /></div>
        <div className="flex flex-col gap-1.5"><label htmlFor="f-wa" className={lbl}>WhatsApp <span className="font-normal text-muted">(optional)</span></label><input id="f-wa" name="whatsapp" type="tel" maxLength={40} autoComplete="tel" className={inp} /></div>
        <div className="flex flex-col gap-1.5"><label htmlFor="f-need" className={lbl}>What do you need?</label><select id="f-need" name="need" className={inp}>{needs.map((n) => <option key={n}>{n}</option>)}</select></div>
      </div>
      <div className="flex flex-col gap-1.5"><label htmlFor="f-link" className={lbl}>Footage link <span className="font-normal text-muted">(optional)</span></label><input id="f-link" name="footageLink" type="url" maxLength={500} placeholder="Google Drive, Dropbox or WeTransfer" className={inp} /></div>
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      {state === "error" && <p role="alert" className="m-0 rounded-xl bg-[#FFE1EF] px-3 py-2 text-sm text-pink-d">{error}</p>}
      <button type="submit" disabled={state === "sending"} className="sheen btn btn-dark min-h-[52px] text-base disabled:opacity-70">{state === "sending" ? "Sending…" : button}</button>
      <p className="m-0 text-[13px] text-muted">{note}</p>
    </form>
  );
}
