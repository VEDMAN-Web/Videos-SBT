import type { Metadata } from "next";
import Hero from "@/components/site/Hero";
import { BeforeAfter, Comparison, Cta, Faq, How, Pricing, Proof, Reviews, Services, Work } from "@/components/site/Sections";
import { getSections, getSettings, getVideos, waLink } from "@/lib/content";
import { JsonLd, faqJsonLd, serviceJsonLd } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: s.seoTitle, description: s.seoDescription, alternates: { canonical: "/" },
    openGraph: { title: s.seoTitle, description: s.seoDescription, url: "/", siteName: "SparkBeta Videos", images: ["/samples/showreel.jpg"], type: "website" },
    twitter: { card: "summary_large_image", title: s.seoTitle, description: s.seoDescription, images: ["/samples/showreel.jpg"] },
  };
}

export default async function Home() {
  const [sections, s, videos] = await Promise.all([getSections(), getSettings(), getVideos({ home: true })]);
  const wa = waLink(s);
  const booking = s.bookingUrl || "/#start";
  const faq = sections.find((x) => x.key === "faq");
  return (
    <>
      <JsonLd data={serviceJsonLd()} />
      {faq && <JsonLd data={faqJsonLd(faq.content.items)} />}
      {sections.map(({ key, content: c }) => {
        switch (key) {
          case "hero": return <Hero key={key} c={c} wa={wa} booking={booking} rating={s.rating} projects={s.projects} />;
          case "proof": return <Proof key={key} c={c} s={s} />;
          case "work": return <Work key={key} c={c} videos={videos} seconds={Number(s.carouselSeconds) || 3} />;
          case "beforeAfter": return <BeforeAfter key={key} c={c} />;
          case "services": return <Services key={key} c={c} />;
          case "comparison": return <Comparison key={key} c={c} />;
          case "pricing": return <Pricing key={key} c={c} waNumber={s.whatsappNumber.replace(/\D/g, "")} />;
          case "how": return <How key={key} c={c} />;
          case "reviews": return <Reviews key={key} c={c} />;
          case "faq": return <Faq key={key} c={c} wa={wa} />;
          case "cta": return <Cta key={key} c={c} wa={wa} booking={booking} />;
          default: return null;
        }
      })}
    </>
  );
}
