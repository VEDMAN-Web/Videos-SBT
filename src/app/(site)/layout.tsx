import Script from "next/script";
import Nav from "@/components/site/Nav";
import Footer from "@/components/site/Footer";
import { PlayerProvider } from "@/components/site/Player";
import Reveal from "@/components/site/Reveal";
import ScrollProgress from "@/components/site/ScrollProgress";
import ChristmasPopup from "@/components/site/ChristmasPopup";
import Track from "@/components/site/Track";
import FreeEditDialog from "@/components/site/FreeEditDialog";
import { getSettings, getVideos, waLink } from "@/lib/content";
import { orgJsonLd, JsonLd } from "@/lib/seo";

export const revalidate = 300;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, videos] = await Promise.all([getSettings(), getVideos()]);
  const wa = waLink(s);
  // Google Analytics: the ID from the admin, else this site's own property (read by the SparkBeta Tech admin).
  const gaId = String(s.gaId || "G-HGKZ036NYR").replace(/[^\w-]/g, ""), pixelId = String(s.pixelId || "").replace(/\D/g, ""), clarityId = String(s.clarityId || "").replace(/[^\w]/g, ""), mpToken = String(s.mixpanelToken || "").replace(/[^\w]/g, "");
  return (
    <>
      <JsonLd data={orgJsonLd(s)} />
      {gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}');`}</Script>
        </>
      )}
      {clarityId && (
        <Script id="clarity-init" strategy="afterInteractive">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`}</Script>
      )}
      {pixelId && (
        <Script id="pixel" strategy="afterInteractive">{`window.__sbvPixel='${pixelId}';!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`}</Script>
      )}
      <Nav wa={wa} />
      <PlayerProvider videos={videos}><main className="overflow-x-clip">{children}</main></PlayerProvider>
      <Reveal />
      <ScrollProgress />
      <Footer s={s} wa={wa} />
      {s.xmasPopup !== "off" && <ChristmasPopup />}
      <Track mixpanelToken={mpToken} />
      <FreeEditDialog wa={wa} />
    </>
  );
}
