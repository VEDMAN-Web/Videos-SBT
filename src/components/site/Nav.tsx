"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";

const LINKS = [
  { label: "Work", href: "/#work" }, { label: "Gallery", href: "/gallery" }, { label: "Pricing", href: "/#pricing" },
  { label: "How it works", href: "/#how" }, { label: "Blog", href: "/blog" }, { label: "FAQ", href: "/#faq" },
];

export default function Nav({ wa }: { wa: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const active = (href: string) => (href === "/gallery" || href === "/blog") && path.startsWith(href);
  return (
    <header className={`sticky top-0 z-30 border-b border-[#EFE9F8] bg-[rgba(255,251,247,0.96)] transition-shadow duration-300 ${scrolled ? "shadow-[0_8px_24px_rgba(76,52,140,0.08)]" : ""}`}>
      <div className="wrap flex items-center justify-between gap-2 px-3 py-3 min-[360px]:gap-3 min-[360px]:px-4 min-[480px]:gap-6 min-[480px]:px-6">
        <Link href="/" className="group flex items-center gap-2.5 text-ink no-underline">
          <Image src="/logo.png" alt="" width={30} height={33} className="h-[33px] w-[30px] object-contain transition-transform duration-700 group-hover:rotate-[360deg]" priority />
          <span className="whitespace-nowrap font-display text-[15px] font-extrabold min-[360px]:text-[17px] min-[480px]:text-[20px] tracking-[-0.03em]">SparkBeta Videos</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 whitespace-nowrap text-[15px] min-[1180px]:flex min-[1320px]:gap-7">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`border-b-2 py-1.5 no-underline transition-colors hover:text-ink ${active(l.href) ? "border-[#C084FC] font-bold text-ink" : "border-transparent font-medium text-body"}`}>{l.label}</Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <a href={wa} target="_blank" rel="noopener" className="nav-wa btn btn-mint hidden min-h-11 px-4 text-sm min-[1180px]:inline-flex"><Icon name="wa" size={17} />WhatsApp us</a>
          <Link href="/#start" data-source="Nav" className="sheen group btn btn-dark min-h-11 px-4 text-sm min-[1180px]:hidden">Free edit<span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span></Link>
          <Link href="/#start" data-source="Nav" className="sheen group btn btn-dark hidden min-h-11 px-[18px] text-sm min-[1180px]:inline-flex">Get my free edit<span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span></Link>
          <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-11 w-11 items-center justify-center rounded-full border border-line-2 bg-white min-[1180px]:hidden">
            <Icon name={open ? "x" : "menu"} size={20} stroke={2.2} />
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" className="border-t border-line bg-cream px-6 pb-5 pt-2 min-[1180px]:hidden">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center border-b border-line-3 text-[17px] font-semibold text-ink no-underline">{l.label}</Link>
          ))}
          <Link href="/#start" data-source="Menu" onClick={() => setOpen(false)} className="sheen btn btn-dark mt-4 min-h-12 w-full">Get my free edit</Link>
          <a href={wa} target="_blank" rel="noopener" className="nav-wa btn btn-mint mt-2.5 min-h-12 w-full"><Icon name="wa" size={16} />WhatsApp us</a>
        </nav>
      )}
    </header>
  );
}
