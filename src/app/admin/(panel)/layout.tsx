import Sidebar from "@/components/admin/Sidebar";
import { db, hasDb } from "@/lib/db";
import { Lead } from "@/lib/models";
import { ensureSeed } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin | SparkBeta Videos", robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  let newLeads = 0;
  if (hasDb()) { await ensureSeed(); await db(); newLeads = await Lead.countDocuments({ status: "New" }); }
  return (
    <div className="flex min-h-screen flex-wrap content-start items-stretch min-[900px]:content-stretch text-[15px] text-ink" style={{ background: "radial-gradient(50% 40% at 100% 0%, #FFE6F2 0%, rgba(255,230,242,0) 70%), radial-gradient(40% 40% at 0% 100%, #EAE1FF 0%, rgba(234,225,255,0) 70%), #F6F2FC" }}>
      <Sidebar newLeads={newLeads} />
      <main className="min-w-0 flex-[999_1_600px] px-5 pb-10 pt-[26px] min-[900px]:px-7">
        <div className="mx-auto max-w-[1180px]">
          {!hasDb() && <p role="alert" className="mb-4 rounded-xl border border-[#FCD88A] bg-[#FFF4DB] px-4 py-2.5 text-sm text-[#7C4A03]">Database is not connected (MONGODB_URI is empty). Changes cannot be saved.</p>}
          {children}
        </div>
      </main>
    </div>
  );
}
