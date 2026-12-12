import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metrics, VerticalCard, HorizontalCard } from "@/components/site/parts";
import { getVideo, getVideos } from "@/lib/content";
import { JsonLd, crumbsJsonLd, videoJsonLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() { return (await getVideos()).map((v) => ({ slug: v.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = await getVideo((await params).slug);
  if (!v) return {};
  const title = v.seoTitle || `${v.title} | Video editing by SparkBeta Videos`;
  const description = v.seoDescription || `${v.title}: ${v.platformTag} edited by SparkBeta Videos. ${v.metrics.join(", ")}.`;
  return { title, description, alternates: { canonical: `/work/${v.slug}` }, openGraph: { title, description, images: v.thumbnailUrl ? [v.thumbnailUrl] : [], type: "video.other" } };
}

export default async function WorkPage({ params }: Props) {
  const v = await getVideo((await params).slug);
  if (!v) notFound();
  const more = (await getVideos()).filter((x) => x.slug !== v.slug && x.format === v.format).slice(0, v.format === "vertical" ? 4 : 3);
  const lib = process.env.BUNNY_STREAM_LIBRARY_ID;
  const vertical = v.format === "vertical";
  return (
    <>
      <JsonLd data={videoJsonLd(v)} />
      <JsonLd data={crumbsJsonLd([["Home", "/"], ["Gallery", "/gallery"], [v.title, `/work/${v.slug}`]])} />
      <section className="px-6 pb-14 pt-10">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="mb-4 text-[13px] text-muted"><Link href="/gallery" className="text-violet-d no-underline">Gallery</Link> / {v.title}</nav>
          <div className="flex flex-wrap items-start gap-x-12 gap-y-8">
            <div className={`relative min-w-0 overflow-hidden rounded-[22px] bg-[#EDE6FF] shadow-[0_24px_60px_rgba(76,52,140,0.18)] ${vertical ? "aspect-[9/16] w-full max-w-[380px] flex-[0_1_380px]" : "aspect-video flex-[999_1_640px]"}`}>
              {v.bunnyVideoId && lib ? (
                <iframe src={`https://iframe.mediadelivery.net/embed/${lib}/${v.bunnyVideoId}?autoplay=false&preload=true&responsive=true`} title={v.title} loading="lazy" allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full border-0" />
              ) : (
                v.thumbnailUrl && <img src={v.thumbnailUrl} alt={v.title} className="absolute inset-0 h-full w-full object-cover" />
              )}
            </div>
            <div className="flex min-w-0 flex-[1_1_320px] flex-col items-start gap-3.5">
              <span className="eyebrow">{v.platformTag} · {v.duration}</span>
              <h1 className="m-0 font-display text-[clamp(32px,3.6vw,46px)] font-extrabold leading-[1.06] tracking-[-0.03em]">{v.title}</h1>
              <Metrics m={v.metrics} />
              {v.seoDescription && <p className="m-0 text-[17px] text-body">{v.seoDescription}</p>}
              <Link href="/#start" className="btn btn-dark mt-2 min-h-[52px] px-[22px] text-base">Get one like this free</Link>
            </div>
          </div>
        </div>
      </section>
      {more.length > 0 && (
        <section className="border-t border-line-3 bg-white px-6 py-14">
          <div className="wrap">
            <h2 className="h2 m-0 mb-5">More <span className="hl">like this</span></h2>
            <div className={`grid gap-3.5 ${vertical ? "grid-cols-2 min-[900px]:grid-cols-4" : "grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))]"}`}>{more.map((x) => vertical ? <VerticalCard key={x.slug} v={x} /> : <HorizontalCard key={x.slug} v={x} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
