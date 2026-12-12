import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Self-hosted variable fonts (SIL Open Font License): faster than Google Fonts and no outside request.
const display = localFont({ src: "./fonts/bricolage.woff2", weight: "200 800", variable: "--font-bricolage", display: "swap" });
const sans = localFont({ src: "./fonts/inter.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://videos.sparkbetatech.com"),
  icons: { icon: "/logo.png", apple: "/logo.png" },
};
export const viewport: Viewport = { themeColor: "#FFFBF7", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Turns on scroll animations; if the animation script never starts, content is shown anyway after 4s */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');setTimeout(function(){if(!document.documentElement.dataset.animReady)document.documentElement.classList.remove('js')},4000)" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
