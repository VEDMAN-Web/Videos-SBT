import Script from "next/script";
import Nav from "@/components/site/Nav";
import Footer from "@/components/site/Footer";
import { getSettings, waLink } from "@/lib/content";
import { orgJsonLd, JsonLd } from "@/lib/seo";

export const revalidate = 300;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const wa = waLink(s);
  return (
    <>
      <JsonLd data={orgJsonLd(s)} />
      {s.gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${s.gaId}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${s.gaId}');`}</Script>
        </>
      )}
      {s.pixelId && (
        <Script id="pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${s.pixelId}');fbq('track','PageView');`}</Script>
      )}
      <Nav wa={wa} />
      <main className="overflow-x-clip">{children}</main>
      <Footer s={s} wa={wa} />
    </>
  );
}
