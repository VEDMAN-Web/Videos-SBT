import LeadsInbox from "@/components/admin/LeadsInbox";
import { db, hasDb } from "@/lib/db";
import { Lead } from "@/lib/models";

export default async function LeadsPage() {
  let leads: any[] = [];
  if (hasDb()) { await db(); leads = JSON.parse(JSON.stringify(await Lead.find().sort({ createdAt: -1 }).limit(500).lean())); }
  return <LeadsInbox initial={leads} />;
}
