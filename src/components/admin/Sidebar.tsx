"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import { logout } from "@/app/admin/actions";

const NAV = [["dash", "Dashboard", "/admin"], ["layers", "Page sections", "/admin/sections"], ["film", "Portfolio", "/admin/portfolio"], ["pen", "Blog", "/admin/blog"], ["inbox", "Leads", "/admin/leads"], ["cog", "Settings", "/admin/settings"]] as const;

export default function Sidebar({ newLeads }: { newLeads: number }) {
  const path = usePathname();
  return (
    <aside className="flex min-w-0 flex-[1_1_100%] flex-col gap-[18px] border-r border-white/80 bg-white/45 px-3.5 py-5 backdrop-blur-[14px] min-[900px]:sticky min-[900px]:top-0 min-[900px]:h-screen min-[900px]:max-w-[248px] min-[900px]:flex-[0_0_248px] min-[900px]:self-start min-[900px]:overflow-y-auto">
      <Link href="/admin" className="flex items-center gap-2.5 px-2 text-ink no-underline"><Image src="/logo.png" alt="" width={28} height={31} /><span className="flex flex-col leading-[1.15]"><span className="font-display text-[17px] font-extrabold tracking-[-0.03em]">SparkBeta Videos</span><span className="text-xs text-muted">Admin</span></span></Link>
      <nav aria-label="Admin" className="grid min-w-0 grid-cols-2 gap-1 min-[560px]:grid-cols-4 min-[900px]:flex min-[900px]:flex-col">
        {NAV.map(([icon, label, href]) => {
          const on = href === "/admin" ? path === "/admin" : path.startsWith(href);
          return (
            <Link key={href} href={href} className={`flex min-h-[42px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 no-underline hover:bg-white/70 ${on ? "bg-white font-bold text-ink shadow-[0_6px_18px_rgba(76,52,140,0.10)]" : "font-medium text-body"}`}>
              <span className={on ? "text-violet" : "text-faint"}><Icon name={icon} /></span>{label}
              {label === "Leads" && newLeads > 0 && <span className="ml-auto rounded-full bg-[#EC4899] px-2 py-px text-xs font-bold text-white">{newLeads}</span>}
            </Link>
          );
        })}
        <form action={logout} className="shrink-0 min-[900px]:hidden"><button type="submit" className="flex min-h-[42px] items-center gap-2.5 whitespace-nowrap rounded-xl px-3 font-medium text-body hover:bg-white/70"><span className="text-faint"><Icon name="logout" /></span>Sign out</button></form>
      </nav>
      <div className="mt-auto hidden flex-col gap-2.5 min-[900px]:flex">
        <a href="/" target="_blank" className="btn btn-soft min-h-10 justify-start rounded-xl px-3 text-sm"><Icon name="ext" size={16} />View live site</a>
        <form action={logout}><button type="submit" className="flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-sm font-medium text-body hover:bg-white/70"><Icon name="logout" size={16} />Sign out</button></form>
      </div>
    </aside>
  );
}
