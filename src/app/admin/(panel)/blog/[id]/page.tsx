import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import PostEditor, { type P } from "@/components/admin/PostEditor";
import { db, hasDb } from "@/lib/db";
import { Post } from "@/lib/models";
import { BLOG_TOPICS } from "@/lib/defaults";
import { SITE } from "@/lib/seo";

const local = (d?: Date) => (d ? new Date(+new Date(d) - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let post: P = { slug: "", title: "", excerpt: "", coverUrl: "", topic: BLOG_TOPICS[0], tags: [], html: "", status: "draft", publishedAt: "", featured: false, seoTitle: "", seoDescription: "", focusKeyword: "" };
  if (id !== "new") {
    if (!hasDb() || !isValidObjectId(id)) notFound();
    await db();
    const doc: any = await Post.findById(id).lean();
    if (!doc) notFound();
    post = { ...post, ...JSON.parse(JSON.stringify(doc)), _id: String(doc._id), publishedAt: local(doc.publishedAt) };
  }
  return <PostEditor initial={post} topics={BLOG_TOPICS} site={SITE()} />;
}
