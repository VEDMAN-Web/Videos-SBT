import type { Metadata } from "next";
import Link from "next/link";
import BlogList from "@/components/site/BlogList";
import { SectionHead } from "@/components/site/parts";
import { getPosts } from "@/lib/content";
import { BLOG_TOPICS } from "@/lib/defaults";
import { JsonLd, crumbsJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Video Editing Blog: Hooks, Captions, Ads & Growth | SparkBeta Videos",
  description: "Playbooks for more views and clicks: video hooks, captions, Meta ad creatives, YouTube retention and short-form growth, from our editors.",
  alternates: { canonical: "/blog" },
  openGraph: { images: ["/samples/showreel.jpg"] },
};

const fmt = (d?: string) => (d ? new Date(d).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" }) : "");

export default async function BlogPage() {
  const posts = await getPosts();
  const featured = posts.find((p) => p.featured) || posts[0];
  const rest = posts.filter((p) => p !== featured);
  return (
    <>
      <JsonLd data={crumbsJsonLd([["Home", "/"], ["Blog", "/blog"]])} />
      <section className="px-6 pb-8 pt-12" style={{ background: "radial-gradient(60% 80% at 90% 0%, #FFE3F1 0%, rgba(255,227,241,0) 60%), radial-gradient(50% 70% at 0% 0%, #EDE4FF 0%, rgba(237,228,255,0) 65%), #FFFBF7" }}>
        <div className="wrap">
          <SectionHead as="h1" eyebrow="Blog" heading="Playbooks for more" highlight="views and clicks." intro="What we learn editing thousands of videos a year, written up so you can use it on your next post." />
          {featured && (
            <article className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-6 rounded-3xl border border-line bg-white p-[18px] shadow-[0_20px_50px_rgba(76,52,140,0.08)]">
              <Link href={`/blog/${featured.slug}`} className="relative block aspect-[16/10] min-w-0 flex-[1_1_520px] overflow-hidden rounded-[18px] bg-[#EDE6FF]">
                {featured.coverUrl && <img src={featured.coverUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">Featured</span>
              </Link>
              <div className="flex min-w-0 flex-[1_1_380px] flex-col items-start gap-3 px-2 py-1.5">
                <div className="flex gap-2.5 text-[13px] text-muted"><span className="font-bold text-pink-d">{featured.topic}</span><span aria-hidden>·</span><span>{fmt(featured.publishedAt)}</span><span aria-hidden>·</span><span>{featured.readMinutes} min read</span></div>
                <h2 className="m-0 font-display text-[clamp(28px,3vw,38px)] font-extrabold leading-[1.1] tracking-[-0.03em]"><Link href={`/blog/${featured.slug}`} className="text-ink no-underline">{featured.title}</Link></h2>
                <p className="desc m-0 text-base text-body">{featured.excerpt}</p>
                <Link href={`/blog/${featured.slug}`} className="btn btn-dark min-h-12 px-5 text-[15px]">Read the post</Link>
              </div>
            </article>
          )}
        </div>
      </section>
      <section className="px-6 pb-14"><div className="wrap"><BlogList posts={rest} topics={BLOG_TOPICS} /></div></section>
    </>
  );
}
