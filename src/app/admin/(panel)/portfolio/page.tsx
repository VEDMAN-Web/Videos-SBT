import PortfolioManager from "@/components/admin/PortfolioManager";
import { db, hasDb } from "@/lib/db";
import { Video } from "@/lib/models";
import { DEFAULT_VIDEOS, VIDEO_CATEGORIES } from "@/lib/defaults";

export default async function PortfolioPage() {
  let list: any[] = DEFAULT_VIDEOS;
  if (hasDb()) { await db(); list = JSON.parse(JSON.stringify(await Video.find().sort({ order: 1, createdAt: 1 }).lean())); }
  return <PortfolioManager initial={list} categories={VIDEO_CATEGORIES} />;
}
