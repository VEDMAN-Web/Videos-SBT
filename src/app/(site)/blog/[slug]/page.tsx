import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/content";
import { JsonLd, crumbsJsonLd, postJsonLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
const fmt = (d?: string) => (d ? new Date(d).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" }) : "");

export async function generateStaticParams() { return (await getPosts()).map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPost((await params).slug);
  if (!p) return {};
  const title = p.seoTitle || p.title, description = p.seoDescription || p.excerpt;
  return { title, description, alternates: { canonical: `/blog/${p.slug}` }, openGraph: { title, description, type: "article", publishedTime: p.publishedAt, images: p.coverUrl ? [p.coverUrl] : ["/samples/showreel.jpg"] } };
}

export default async function PostPage({ params }: Props) {
  const p = await getPost((await params).slug);
  if (!p) notFound();
  const more = (await getPosts()).filter((x) => x.slug !== p.slug).slice(0, 3);
  return (
    <>
      <JsonLd data={postJsonLd(p)} />
      <JsonLd data={crumbsJsonLd([["Home", "/"], ["Blog", "/blog"], [p.title, `/blog/${p.slug}`]])} />
      <article className="px-6 pb-14 pt-10">
        <div className="mx-auto max-w-[760px]">
          <nav aria-label="Breadcrumb" className="mb-4 text-[13px] text-muted"><Link href="/blog" className="text-violet-d no-underline">Blog</Link>/{p.topic}</nav>
          <h1 className="m-0 font-display text-[clamp(32px,4vw,50px)] font-extrabold leading-[1.06] tracking-[-0.035em]">{p.title}</h1>
          <div className="mt-4 flex flex-wrap gap-2.5 text-sm text-muted"><span className="font-bold text-pink-d">{p.topic}</span><span aria-hidden>·</span><span>{fmt(p.publishedAt)}</span><span aria-hidden>·</span><span>{p.readMinutes} min read</span></div>
          {p.coverUrl && <div className="relative mt-7 aspect-[16/9] overflow-hidden rounded-[22px] bg-[#EDE6FF]"><img src={p.coverUrl} alt="" className="absolute inset-0 h-full w-full object-cover" /></div>}
          <div className="prose-post mt-8 text-[18px] leading-[1.75] text-[#2A2440]" dangerouslySetInnerHTML={{ __html: p.html }} />
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[20px] p-6" style={{ background: "linear-gradient(120deg, #F1E9FF 0%, #FFE6F2 55%, #FFEEDF 100%)" }}>
            <div><strong className="font-display text-[22px]">Want this done for you?</strong><p className="m-0 text-body">Send one clip. We edit it free in 24-48 hours.</p></div>
            <Link href="/#start" className="btn btn-dark min-h-12 px-5 text-[15px]">Get my free edit</Link>
          </div>
        </div>
      </article>
      {more.length > 0 && (
        <section className="border-t border-line-3 bg-white px-6 py-14">
          <div className="wrap">
            <h2 className="h2 m-0 mb-5">Keep <span className="hl">reading</span></h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-5">
              {more.map((m) => (
                <Link key={m.slug} href={`/blog/${m.slug}`} className="flex flex-col gap-3 text-ink no-underline">
                  <span className="relative block aspect-[16/10] overflow-hidden rounded-2xl bg-[#EDE6FF]">{m.coverUrl && <img src={m.coverUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}</span>
                  <strong className="font-display text-[20px] leading-[1.2] tracking-[-0.02em]">{m.title}</strong>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
