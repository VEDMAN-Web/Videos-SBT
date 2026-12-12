import type { Settings } from "./defaults";
import type { PostData, VideoData } from "./content";
import { createElement } from "react";

export const SITE = () => (process.env.SITE_URL || "https://videos.sparkbetatech.com").replace(/\/$/, "");

export function JsonLd({ data }: { data: object }) {
  return createElement("script", { type: "application/ld+json", dangerouslySetInnerHTML: { __html: JSON.stringify(data).replace(/</g, "\\u003c") } });
}

export const orgJsonLd = (s: Settings) => ({
  "@context": "https://schema.org", "@type": "Organization", name: "SparkBeta Videos", url: SITE(), logo: `${SITE()}/logo.png`,
  parentOrganization: { "@type": "Organization", name: "SparkBeta Tech", url: "https://sparkbetatech.com" },
  contactPoint: { "@type": "ContactPoint", telephone: s.whatsappNumber.replace(/\s/g, ""), contactType: "sales", availableLanguage: ["English"] },
});

export const serviceJsonLd = () => ({
  "@context": "https://schema.org", "@type": "Service", serviceType: "Video editing", name: "Dedicated video editing for brands and creators",
  provider: { "@type": "Organization", name: "SparkBeta Videos", url: SITE() }, areaServed: "US",
  offers: { "@type": "AggregateOffer", priceCurrency: "USD", lowPrice: "6", highPrice: "899" },
});

export const faqJsonLd = (items: { q: string; a: string }[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: items.filter((i) => !i.a.includes("[")).map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
});

const iso = (d: string) => { const [m, s] = d.split(":").map(Number); return Number.isFinite(m) && Number.isFinite(s) ? `PT${m}M${s}S` : undefined; };
export const videoJsonLd = (v: VideoData) => ({
  "@context": "https://schema.org", "@type": "VideoObject", name: v.title, description: v.seoDescription || `${v.title}, edited by SparkBeta Videos.`,
  thumbnailUrl: v.thumbnailUrl?.startsWith("http") ? v.thumbnailUrl : `${SITE()}${v.thumbnailUrl}`, uploadDate: v.updatedAt || "2026-12-01",
  duration: v.duration ? iso(v.duration) : undefined,
  embedUrl: v.bunnyVideoId ? `https://iframe.mediadelivery.net/embed/${process.env.BUNNY_STREAM_LIBRARY_ID}/${v.bunnyVideoId}` : undefined,
});

export const postJsonLd = (p: PostData) => ({
  "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.seoDescription || p.excerpt,
  image: p.coverUrl?.startsWith("http") ? p.coverUrl : `${SITE()}${p.coverUrl}`, datePublished: p.publishedAt, dateModified: p.updatedAt || p.publishedAt,
  author: { "@type": "Organization", name: "SparkBeta Videos" }, publisher: { "@type": "Organization", name: "SparkBeta Videos", logo: { "@type": "ImageObject", url: `${SITE()}/logo.png` } },
  mainEntityOfPage: `${SITE()}/blog/${p.slug}`,
});

export const crumbsJsonLd = (items: [string, string][]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE()}${path}` })),
});
