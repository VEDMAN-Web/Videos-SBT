import PortfolioManager from "@/components/admin/PortfolioManager";
import { db, hasDb } from "@/lib/db";
import { Video } from "@/lib/models";
import { DEFAULT_VIDEOS } from "@/lib/defaults";
import { getSettings } from "@/lib/content";

export default async function PortfolioPage() {
  let list: any[] = DEFAULT_VIDEOS;
  if (hasDb()) { await db(); list = JSON.parse(JSON.stringify(await Video.find().sort({ order: 1, createdAt: 1 }).lean())); }
  return <PortfolioManager initial={list} categories={(await getSettings()).categories} />;
}
