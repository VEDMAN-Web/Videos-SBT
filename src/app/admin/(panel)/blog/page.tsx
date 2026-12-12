import Link from "next/link";
import Icon from "@/components/Icon";
import { Chip, TopBar } from "@/components/admin/ui";
import { db, hasDb } from "@/lib/db";
import { Post } from "@/lib/models";

export default async function BlogAdmin() {
  let posts: any[] = [];
  if (hasDb()) { await db(); posts = await Post.find().sort({ publishedAt: -1, createdAt: -1 }).lean(); }
  const now = Date.now();
  const status = (p: any) => (p.status === "draft" ? ["Draft", "grey"] : p.publishedAt && +new Date(p.publishedAt) > now ? ["Scheduled", "amber"] : ["Published", "mint"]) as [string, "grey" | "amber" | "mint"];
  return (
    <>
      <TopBar title="Blog posts" crumb="Blog" help={<>All blog posts. Click a post to edit it, or press <b>New post</b> to write one.<br /><b>Draft</b>: hidden from the site.<br /><b>Scheduled</b>: goes live on its publish date.<br /><b>Published</b>: live now.<br /><b>Featured</b>: shown big at the top of the Blog page.</>} sub={`${posts.filter((p) => p.status === "published").length} published · ${posts.filter((p) => p.status === "draft").length} drafts`}>
        <Link href="/admin/blog/new" className="btn btn-dark min-h-11 px-[18px] text-sm"><Icon name="plus" size={16} />New post</Link>
      </TopBar>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {posts.length === 0 && <li className="card p-6 text-center text-muted">No posts yet.</li>}
        {posts.map((p) => { const [label, tone] = status(p); return (
          <li key={String(p._id)}>
            <Link href={`/admin/blog/${p._id}`} className="card flex items-center gap-3.5 p-3 text-ink no-underline hover:border-lav">
              <span className="hidden h-[60px] w-[100px] shrink-0 overflow-hidden rounded-lg bg-mist min-[560px]:block">{p.coverUrl && <img src={p.coverUrl} alt="" className="h-full w-full object-cover" />}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-1"><strong className="truncate text-[15px]">{p.title}</strong><span className="truncate text-xs text-muted">{p.topic} · {p.readMinutes} min read{p.publishedAt ? ` · ${new Date(p.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}` : ""}</span></span>
              {p.featured && <span className="hidden min-[560px]:inline"><Chip tone="violet">Featured</Chip></span>}
              <Chip tone={tone}>{label}</Chip>
            </Link>
          </li>
        ); })}
      </ul>
    </>
  );
}
