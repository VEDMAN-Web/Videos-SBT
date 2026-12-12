import SectionsEditor from "@/components/admin/SectionsEditor";
import { getSections } from "@/lib/content";
import { SECTION_LABELS } from "@/lib/defaults";

export default async function SectionsPage() {
  const rows = await getSections(true);
  return <SectionsEditor initial={rows.map(({ key, visible, content }) => ({ key, visible, content }))} labels={SECTION_LABELS} />;
}
