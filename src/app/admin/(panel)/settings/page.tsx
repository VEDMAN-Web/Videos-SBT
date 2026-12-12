import SettingsForm from "@/components/admin/SettingsForm";
import { getSettings } from "@/lib/content";

export default async function SettingsPage() {
  return <SettingsForm initial={(await getSettings()) as Record<string, string | number>} />;
}
