"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { parseVideoLink } from "@/lib/media";
import type { VideoData } from "@/lib/content";
import { track } from "@/lib/track";

type Ctx = { open: (slug: string) => boolean };
const PlayerCtx = createContext<Ctx>({ open: () => false });

/** The playing area: thumbnail with a play button until clicked, then the YouTube / Vimeo / Drive player. */
export function Screen({ v, autoPlay = false }: { v: VideoData; autoPlay?: boolean }) {
  const m = parseVideoLink(v.videoUrl);
  const [on, setOn] = useState(autoPlay);
  useEffect(() => setOn(autoPlay), [v.slug, autoPlay]);
  const thumb = v.thumbnailUrl || m?.thumb;
  if (on && m) {
    return m.provider === "file"
      ? <video src={m.embed} controls autoPlay playsInline poster={thumb} className="absolute inset-0 h-full w-full bg-black object-contain" />
      : <iframe key={m.embed} src={m.embed} title={v.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full border-0 bg-black" />;
  }
  return (
    <>
      {thumb && <img src={thumb} alt={v.title} className="absolute inset-0 h-full w-full object-cover" />}
      {m ? (
        <button type="button" onClick={() => { setOn(true); track("PlayVideo", { content_name: v.title }); }} aria-label={`Play ${v.title}`} className="absolute inset-0 flex items-center justify-center bg-[rgba(22,17,43,0.18)] transition-colors hover:bg-[rgba(22,17,43,0.08)]">
          <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-white/95 text-ink shadow-[0_10px_30px_rgba(0,0,0,0.25)]"><Icon name="play" size={28} /></span>
        </button>
      ) : (
        <span className="absolute inset-x-3 bottom-3 rounded-xl bg-[rgba(22,17,43,0.72)] px-3 py-2 text-center text-[13px] font-semibold text-white">Sample thumbnail. The full edit is coming soon.</span>
      )}
    </>
  );
}

export function PlayerProvider({ videos, children }: { videos: VideoData[]; children: React.ReactNode }) {
  const [idx, setIdx] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const v = idx === null ? null : videos[idx];
  const same = v ? videos.filter((x) => x.format === v.format) : [];
  const pos = v ? same.findIndex((x) => x.slug === v.slug) : -1;

  const open = useCallback((slug: string) => {
    const i = videos.findIndex((x) => x.slug === slug);
    if (i < 0) return false;
    track("ViewContent", { content_name: videos[i].title, content_type: "video", content_category: videos[i].format });
    lastFocus.current = document.activeElement as HTMLElement;
    setIdx(i);
    return true;
  }, [videos]);
  const close = useCallback(() => { setIdx(null); lastFocus.current?.focus(); }, []);
  const step = useCallback((d: number) => {
    if (!v || same.length < 2) return;
    const next = same[(pos + d + same.length) % same.length];
    setIdx(videos.findIndex((x) => x.slug === next.slug));
  }, [v, same, pos, videos]);

  useEffect(() => {
    if (!v) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [v, close, step]);

  const vertical = v?.format === "vertical";
  const nav = "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/22 disabled:opacity-30";
  return (
    <PlayerCtx.Provider value={{ open }}>
      {children}
      {v && (
        <div role="dialog" aria-modal="true" aria-label={v.title} className="fade-in fixed inset-0 z-50 flex items-center justify-center bg-[rgba(14,10,30,0.88)] p-3 backdrop-blur-sm min-[700px]:p-6" onClick={(e) => e.target === e.currentTarget && close()}>
          <div key={v.slug} className={`modal-in flex w-full flex-col gap-3 ${vertical ? "max-w-[min(420px,calc((100dvh-170px)*9/16))]" : "max-w-[min(1100px,calc((100dvh-170px)*16/9))]"}`}>
            <div className="flex items-center justify-between gap-3 text-white">
              <div className="min-w-0"><div className="truncate font-display text-lg font-bold">{v.title}</div><div className="truncate text-[13px] text-white/70">{[v.platformTag, ...v.metrics].filter(Boolean).join(" · ")}</div></div>
              <button ref={closeRef} type="button" onClick={close} aria-label="Close video" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/12 hover:bg-white/22"><Icon name="x" size={20} stroke={2.4} /></button>
            </div>
            <div className={`relative w-full overflow-hidden rounded-2xl bg-black shadow-[0_30px_80px_rgba(0,0,0,0.5)] ${vertical ? "aspect-[9/16]" : "aspect-video"}`}><Screen v={v} autoPlay /></div>
            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={() => step(-1)} disabled={same.length < 2} aria-label="Previous video" className={nav}><Icon name="chevL" size={22} stroke={2.4} /></button>
              <span className="text-[13px] font-semibold text-white/70">{pos + 1}/{same.length}</span>
              <Link href="/#start" onClick={close} className="btn btn-grad min-h-11 px-4 text-sm">Get one like this free</Link>
              <button type="button" onClick={() => step(1)} disabled={same.length < 2} aria-label="Next video" className={nav}><Icon name="chevR" size={22} stroke={2.4} /></button>
            </div>
          </div>
        </div>
      )}
    </PlayerCtx.Provider>
  );
}

/** A link to the video's own page that opens the player pop-up instead (ctrl/cmd-click still opens the page). */
export function PlayLink({ slug, className, label, tilt, children }: { slug: string; className?: string; label: string; tilt?: number; children: React.ReactNode }) {
  const { open } = useContext(PlayerCtx);
  return (
    <a href={`/work/${slug}`} aria-label={label} className={className} data-tilt={tilt} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; if (open(slug)) e.preventDefault(); }}>
      {children}
    </a>
  );
}
