"use client";
import { useState } from "react";
import Link from "next/link";
import type { PostData } from "@/lib/content";

const fmt = (d?: string) => (d ? new Date(d).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" }) : "");

export default function BlogList({ posts, topics }: { posts: PostData[]; topics: string[] }) {
  const [t, setT] = useState("All");
  const list = posts.filter((p) => t === "All" || p.topic === t);
  return (
    <>
      <div role="tablist" aria-label="Topics" className="flex flex-wrap gap-2">
        {["All", ...topics].map((x) => <button key={x} type="button" role="tab" aria-selected={x === t} onClick={() => setT(x)} className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${x === t ? "border-ink bg-ink text-white" : "border-line-2 bg-white text-body"}`}>{x}</button>)}
      </div>
      <div id="posts" className="mt-10">
        <div className="mb-[18px] flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2"><h2 className="m-0 font-display text-[28px] font-bold tracking-[-0.02em]">Latest posts</h2><span className="text-sm text-muted">New playbook every week</span></div>
        {list.length === 0 && <p className="text-body">No posts in this topic yet.</p>}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-x-5 gap-y-7">
          {list.map((p, i) => (
            <article key={p.slug} data-reveal style={{ ["--d" as string]: `${Math.min(i, 5) * 70}ms` }} className="flex flex-col gap-3 pb-1.5">
              <Link href={`/blog/${p.slug}`} className="zoom-img relative block aspect-[16/10] overflow-hidden rounded-2xl bg-[#EDE6FF]">
                {p.coverUrl && <img src={p.coverUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
                {p.topic && <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-[3px] text-xs font-bold text-ink">{p.topic}</span>}
              </Link>
              <div className="flex gap-2.5 text-[13px] text-muted"><span>{fmt(p.publishedAt)}</span><span aria-hidden>·</span><span>{p.readMinutes} min read</span></div>
              <h3 className="m-0 font-display text-[21px] font-bold leading-[1.2] tracking-[-0.02em]"><Link href={`/blog/${p.slug}`} className="text-ink no-underline">{p.title}</Link></h3>
              <p className="desc m-0 text-[15px] text-body">{p.excerpt}</p>
              <Link href={`/blog/${p.slug}`} className="text-sm font-semibold text-violet-d no-underline">Read the post →</Link>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
