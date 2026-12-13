import SettingsForm from "@/components/admin/SettingsForm";
import DriveCard from "@/components/admin/DriveCard";
import { getSettings } from "@/lib/content";
import { driveStatus } from "@/lib/drive";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ drive?: string; msg?: string }> }) {
  const { categories, ...rest } = await getSettings();
  const q = await searchParams;
  const status = await driveStatus().catch(() => ({ configured: true, connected: false }));
  const notice = q.drive === "connected" ? { ok: true, text: "Google Drive connected. You can now upload video files in Portfolio." } : q.drive === "error" ? { ok: false, text: q.msg || "Could not connect Google Drive." } : undefined;
  return <SettingsForm initial={rest as Record<string, string | number>} top={<DriveCard status={status} notice={notice} />} />;
}
