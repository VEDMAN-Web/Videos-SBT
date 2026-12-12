import type { MetadataRoute } from "next";
import { getPosts, getVideos } from "@/lib/content";
import { SITE } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, videos] = await Promise.all([getPosts(), getVideos()]);
  const u = SITE();
  return [
    { url: `${u}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${u}/gallery`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${u}/blog`, changeFrequency: "weekly", priority: 0.8 },
    ...videos.map((v) => ({ url: `${u}/work/${v.slug}`, lastModified: v.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...posts.map((p) => ({ url: `${u}/blog/${p.slug}`, lastModified: p.updatedAt || p.publishedAt, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
