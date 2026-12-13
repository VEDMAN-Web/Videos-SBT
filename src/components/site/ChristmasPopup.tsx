"use client";
import { track, trackLead } from "@/lib/track";
import { useEffect, useRef, useState } from "react";

type Step = "hidden" | "offer" | "form" | "done" | "closed";
const KEY = "sbv-xmas";
const FLAKES = [[5, 18, 10, 0, 0.8], [16, 12, 13, -6, 0.6], [28, 22, 11, -3, 0.7], [44, 14, 12, -9, 0.6], [61, 20, 9.5, -1, 0.75], [76, 12, 14, -7, 0.6], [92, 18, 10.5, -4, 0.7]];

const remember = (v: string) => { try { localStorage.setItem(KEY, v); } catch {} };
const recall = () => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } };

function Starburst({ size }: { size: number }) {
  return (
    <div aria-hidden className="xm-pop absolute" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 100 100" className="xm-spin absolute inset-0"><polygon fill="#fbbf24" stroke="#f59e0b" strokeWidth="1.5" points="50,2 57,16 72,8 74,24 90,24 85,39 98,48 86,58 93,73 77,75 74,91 60,84 50,98 40,84 26,91 23,75 7,73 14,58 2,48 15,39 10,24 26,24 28,8 43,16" /></svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-[#7c2d12]">
        <span className="font-extrabold tracking-[.06em]" style={{ fontSize: size * 0.093 }}>1ST EDIT</span>
        <span className="font-display font-extrabold leading-none tracking-[-0.03em]" style={{ fontSize: size * 0.23 }}>FREE</span>
      </div>
    </div>
  );
}

export default function ChristmasPopup() {
  const [step, setStep] = useState<Step>("hidden");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [peek, setPeek] = useState(false); // reopen button: just the elf until hovered or tapped
  const dialog = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const open = step === "offer" || step === "form" || step === "done";

  useEffect(() => {
    const seen = recall();
    if (seen === "claimed") return;
    if (seen === "closed") { setStep("closed"); return; }
    const t = setTimeout(() => { setStep((s) => (s === "hidden" ? "offer" : s)); track("ChristmasPopupShown"); }, 15000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    lastFocus.current ??= document.activeElement as HTMLElement;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = dialog.current?.querySelector<HTMLElement>("[data-autofocus]") || dialog.current;
    first?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !dialog.current) return;
      const els = [...dialog.current.querySelectorAll<HTMLElement>("button, input, select, a[href]")].filter((x) => !x.hasAttribute("disabled"));
      if (!els.length) return;
      const a = els[0], b = els[els.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
      else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [open, step]);

  useEffect(() => {
    if (!peek || step !== "closed") return;
    const t = setTimeout(() => setPeek(false), 4000);
    return () => clearTimeout(t);
  }, [peek, step]);

  function close() {
    if (step === "offer" || step === "form") track("ChristmasPopupClosed", { content_name: step });
    setStep((s) => { const claimed = s === "done"; remember(claimed ? "claimed" : "closed"); return claimed ? "hidden" : "closed"; });
    lastFocus.current?.focus?.({ preventScroll: true }); lastFocus.current = null;
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true); setError("");
    const d = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: d.name, email: d.email, whatsapp: d.whatsapp, need: d.need, footageLink: d.footageLink, company: d.company, source: "Christmas popup" }) }).catch(() => null);
    setSending(false);
    if (res?.ok) { setStep("done"); remember("claimed"); trackLead("Christmas popup", d); }
    else setError((await res?.json().catch(() => ({})))?.error || "Something went wrong. Please try WhatsApp instead.");
  }

  if (step === "hidden") return null;
  if (step === "closed") return (
    <button type="button" aria-label="Free Christmas edit"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(true)} onPointerLeave={(e) => e.pointerType === "mouse" && setPeek(false)}
      onClick={() => { if (!peek) { setPeek(true); return; } setStep("offer"); track("ChristmasPopupReopened"); }}
      className="xm-cta fixed bottom-[84px] left-3 z-[70] flex h-14 items-center rounded-full bg-[linear-gradient(135deg,#f43f5e,#be123c)] p-1.5 text-[15px] font-extrabold text-white shadow-[0_14px_30px_rgba(190,18,60,.4)] min-[760px]:bottom-6 min-[760px]:left-6">
      <img src="/xmas/elf-face.webp" alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full bg-[#fffaf3] object-cover" />
      <span className={`overflow-hidden whitespace-nowrap transition-[max-width,padding,opacity] duration-300 ease-out ${peek ? "max-w-[180px] pl-2 pr-3.5 opacity-100" : "max-w-0 px-0 opacity-0"}`}>Free Christmas edit</span>
    </button>
  );

  const label = "flex flex-col gap-1.5 text-[13px] font-semibold text-[#3b2f2a]";
  return (
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 bg-[rgba(14,30,52,0.7)]" onClick={close} />
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {FLAKES.map(([l, s, dur, del, o], i) => (
          <svg key={i} width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" className="xm-fall absolute top-0" style={{ left: `${l}%`, opacity: o, animationDuration: `${dur}s`, animationDelay: `${del}s` }}><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" /></svg>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-3.5 bottom-4 flex justify-center min-[760px]:inset-0 min-[760px]:items-center min-[760px]:p-6">
        <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="xm-title" tabIndex={-1} className="xm-in outline-none pointer-events-auto relative w-full max-w-[960px] rounded-[30px] bg-[repeating-linear-gradient(45deg,#e11d48_0_18px,#fff_18px_36px)] p-2 shadow-[0_50px_110px_rgba(0,0,0,.5)] min-[760px]:rounded-[36px] min-[760px]:p-2.5">
          {step === "offer" && (
            <div className="pointer-events-none absolute -top-[190px] left-1/2 h-[200px] w-[220px] -translate-x-1/2 min-[760px]:hidden">
              <img src="/xmas/elf-snowman.webp" alt="" width={220} height={215} className="xm-float absolute bottom-0 w-[220px] drop-shadow-[0_14px_18px_rgba(0,0,0,.25)]" />
              <div className="absolute -left-[40px] top-[60px]"><Starburst size={80} /></div>
            </div>
          )}
          <div className="relative flex max-h-[calc(100dvh-60px)] overflow-y-auto rounded-[23px] bg-[radial-gradient(90%_80%_at_85%_20%,#e8f6ee_0%,#fffaf3_55%)] min-[760px]:min-h-[500px] min-[760px]:overflow-visible min-[760px]:rounded-[27px]">
            <button type="button" aria-label="Close" onClick={close} className="absolute right-3 top-3 z-[3] flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-[0_6px_18px_rgba(0,0,0,.15)] min-[760px]:right-4 min-[760px]:top-4">
              <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b2f2a" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>

            <div className={`relative z-[2] flex flex-1 flex-col justify-center px-5 pb-6 ${step === "form" ? "pt-6" : "pt-16"} text-center min-[760px]:py-10 min-[760px]:pl-[50px] min-[760px]:pr-2.5 min-[760px]:text-left`}>
              {step === "offer" && (
                <div className="flex flex-col items-center gap-4 min-[760px]:items-start min-[760px]:gap-[18px]">
                  <div className="flex items-center gap-2.5">
                    <svg aria-hidden width="40" height="28" viewBox="0 0 40 28"><path d="M4 16c4-10 12-12 16-12-2 4 0 8 4 10-6 2-14 6-20 2z" fill="#15803d" /><path d="M36 16c-4-10-12-12-16-12 2 4 0 8-4 10 6 2 14 6 20 2z" fill="#16a34a" /><circle cx="17" cy="20" r="4" fill="#e11d48" /><circle cx="23" cy="20" r="4" fill="#be123c" /><circle cx="20" cy="15" r="4" fill="#f43f5e" /></svg>
                    <span className="text-xs font-extrabold uppercase tracking-[.1em] text-[#15803d] min-[760px]:text-[13px]">Christmas gift from our elves</span>
                  </div>
                  <h2 id="xm-title" className="m-0 font-display text-[34px] font-extrabold leading-none tracking-[-0.035em] text-[#1f1410] min-[760px]:text-[54px]">Ho ho ho! Your first video edit is <span className="relative whitespace-nowrap text-[#e11d48]">on us<svg aria-hidden viewBox="0 0 150 14" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-2.5 h-3.5 w-full"><path d="M3 9c30-8 60 4 90-2s40-4 54 0" fill="none" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" /></svg></span></h2>
                  <p className="m-0 max-w-[470px] text-[15px] leading-[1.55] text-[#5b4a42] min-[760px]:text-[17px]">Send us one raw clip. Our elves cut it, caption it and fix the colour and sound, back in 24-48 hours. No card. No contract.</p>
                  <div className="mt-1 flex w-full flex-col items-center gap-1 min-[760px]:mt-2 min-[760px]:w-auto min-[760px]:flex-row min-[760px]:gap-4">
                    <button type="button" onClick={() => { setStep("form"); track("ChristmasRedeemClick"); }} className="xm-cta relative flex h-[58px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[linear-gradient(135deg,#f43f5e_0%,#e11d48_50%,#be123c_100%)] px-5 text-base min-[760px]:gap-2.5 min-[760px]:px-[34px] font-extrabold text-white min-[760px]:h-[62px] min-[760px]:w-auto min-[760px]:text-lg">Yes! Redeem my free edit <span aria-hidden>→</span></button>
                    <button type="button" onClick={close} className="h-12 whitespace-nowrap px-2.5 text-[15px] font-semibold text-[#7a6a62] min-[760px]:h-[62px]">Maybe later</button>
                  </div>
                </div>
              )}

              {step === "form" && (
                <form onSubmit={submit} className="flex flex-col gap-3.5 text-left">
                  <div className="text-xs font-extrabold uppercase tracking-[.1em] text-[#15803d] min-[760px]:text-[13px]">Step 2 of 2 · Almost yours</div>
                  <h2 id="xm-title" className="m-0 mb-0.5 pr-10 font-display text-[26px] font-extrabold leading-[1.05] tracking-[-0.02em] text-[#1f1410] min-[760px]:text-[34px]">Where should our elves send your free edit?</h2>
                  <div className="grid grid-cols-1 gap-3 min-[560px]:grid-cols-2">
                    <label className={label}>Your name<input data-autofocus className="xm-fld" name="name" required maxLength={100} autoComplete="name" placeholder="Your full name" /></label>
                    <label className={label}>Email<input className="xm-fld" type="email" name="email" required maxLength={200} autoComplete="email" placeholder="you@company.com" /></label>
                    <label className={label}>WhatsApp (optional)<input className="xm-fld" type="tel" name="whatsapp" maxLength={40} autoComplete="tel" placeholder="With country code" /></label>
                  </div>
                  <label className={label}>Footage link (optional)<input className="xm-fld" type="url" name="footageLink" maxLength={500} placeholder="Google Drive, Dropbox or WeTransfer link" /></label>
                  <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
                  {error && <p role="alert" className="m-0 rounded-xl bg-[#FFE4E6] px-3 py-2 text-sm text-[#9F1239]">{error}</p>}
                  <div className="mt-1.5 flex flex-col items-stretch gap-1 min-[560px]:flex-row min-[560px]:items-center min-[560px]:gap-3.5">
                    <button type="submit" disabled={sending} className="xm-cta relative h-[58px] rounded-full bg-[linear-gradient(135deg,#f43f5e_0%,#e11d48_50%,#be123c_100%)] px-[30px] text-[17px] font-extrabold text-white disabled:opacity-70">{sending ? "Sending..." : "Claim my free edit"}</button>
                    <button type="button" onClick={() => setStep("offer")} className="h-12 px-2.5 text-sm font-semibold text-[#7a6a62]">← Back</button>
                  </div>
                  <div className="text-center text-[12.5px] text-[#7a6a62] min-[560px]:text-left">No spam. We only use this to send your edit.</div>
                </form>
              )}

              {step === "done" && (
                <div className="flex flex-col items-center gap-4 min-[760px]:items-start">
                  <div className="flex h-[66px] w-[66px] items-center justify-center rounded-full bg-[#15803d]"><svg aria-hidden width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg></div>
                  <h2 id="xm-title" className="m-0 font-display text-[34px] font-extrabold leading-[1.02] tracking-[-0.03em] text-[#1f1410] min-[760px]:text-[44px]">You&apos;re on the nice list!</h2>
                  <p className="m-0 max-w-[430px] text-[15px] leading-[1.55] text-[#5b4a42] min-[760px]:text-[17px]">Your free edit is reserved. We&apos;ll message you on WhatsApp or email to collect your footage.</p>
                  <button type="button" data-autofocus onClick={close} className="h-[54px] rounded-full bg-[#1f1410] px-7 text-base font-extrabold text-white">Back to the site</button>
                </div>
              )}
            </div>

            <div className="relative hidden w-[400px] shrink-0 min-[760px]:block max-[900px]:w-[300px]">
              <img src="/xmas/elf-snowman.webp" alt="A winking elf with a video camera next to a smiling snowman holding a present" width={410} height={400} className="xm-float absolute bottom-0 right-0 w-full max-w-[410px] drop-shadow-[0_20px_24px_rgba(0,0,0,.22)]" />
              <div className="absolute -left-1.5 -top-9"><Starburst size={130} /></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
