import SettingsForm from "@/components/admin/SettingsForm";
import { getSettings } from "@/lib/content";

export default async function SettingsPage() {
  const { categories, ...rest } = await getSettings();
  return <SettingsForm initial={rest as Record<string, string | number>} />;
}
