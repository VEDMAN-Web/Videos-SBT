"use client";
import { useState } from "react";
import { HorizontalCard, SubHead, VerticalCard } from "./parts";
import type { VideoData } from "@/lib/content";

export default function GalleryGrid({ videos, cats }: { videos: VideoData[]; cats: { id: string; label: string }[] }) {
  const [tab, setTab] = useState("all");
  const all = [{ id: "all", label: "All" }, ...cats];
  const has = (v: VideoData, c: string) => c === "all" || v.categories.includes(c);
  const list = videos.filter((v) => has(v, tab));
  const v = list.filter((x) => x.format === "vertical"), h = list.filter((x) => x.format === "horizontal");
  return (
    <>
      <div role="tablist" aria-label="Filter videos" className="mb-6 flex flex-wrap gap-2">
        {all.map((c) => {
          const on = c.id === tab, count = videos.filter((x) => has(x, c.id)).length;
          if (!count) return null;
          return <button key={c.id} type="button" role="tab" aria-selected={on} onClick={() => setTab(c.id)} className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${on ? "border-ink bg-ink text-white" : "border-line-2 bg-white text-body"}`}>{c.label} <span className="font-medium opacity-60">{count}</span></button>;
        })}
      </div>
      {v.length > 0 && (
        <div className="mb-9">
          <SubHead title="Vertical" note="9:16 for Reels, TikTok, Shorts and Stories" link="Get one like this free" href="/#start" />
          <div className="grid grid-cols-2 gap-3.5 min-[900px]:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]">{v.map((x) => <VerticalCard key={x.slug} v={x} />)}</div>
        </div>
      )}
      {h.length > 0 && (
        <div>
          <SubHead title="Horizontal" note="16:9 for YouTube, websites and presentations" link="Get one like this free" href="/#start" />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-3.5">{h.map((x) => <HorizontalCard key={x.slug} v={x} />)}</div>
        </div>
      )}
    </>
  );
}
