import type { Metadata } from "next";
import Legal from "@/components/site/Legal";

export const metadata: Metadata = {
  title: "Terms of service | SparkBeta Videos",
  description: "The terms for our free first edit, paid video editing plans, revisions, payments and ownership of your footage and final videos.",
  alternates: { canonical: "/terms" },
  openGraph: { images: ["/samples/showreel.jpg"] },
};

export default function Page() {
  return (
    <Legal title="Terms of service" updated="December 13, 2026">
      {({ wa, phone }) => (<>
        <p>These terms cover video editing services from SparkBeta Videos, a service of SparkBeta Tech, Surat, Gujarat, India. By using this site or hiring us, you agree to them.</p>
        <h2>Free first edit</h2>
        <p>New clients can get one short video edited free, so you can judge our work before paying. There is no card needed and no obligation to buy. We may decline a free edit request that is not a fit, for example very long footage or content we do not work on.</p>
        <h2>Paid work</h2>
        <p>Prices, hours, turnaround and the number of revisions are agreed in your plan or written quote before work starts. Prices on this site are in US dollars and may change, but never for work already agreed.</p>
        <h2>Payment</h2>
        <p>Monthly plans are paid in advance. One-off projects need an advance before work starts, with the balance due on delivery. We can pause work on unpaid invoices.</p>
        <h2>Your content and ownership</h2>
        <p>You own your footage. Once paid in full, you own the final edited videos and can use them anywhere. You confirm you have the rights to everything you send us, including music, logos and people on camera. We only add a video to our portfolio with your written permission.</p>
        <h2>Revisions and turnaround</h2>
        <p>Turnaround times on this site are typical, not guaranteed, and start once we have all footage and a clear brief. Revisions cover changes to the agreed brief. A brand new direction counts as a new edit.</p>
        <h2>Cancelling</h2>
        <p>You can cancel a monthly plan before the next billing date. Work already paid for in the current period will be delivered.</p>
        <h2>Limits</h2>
        <p>We do our best on every edit, but we cannot promise specific views, sales or ad results. Our total liability for any project is limited to the amount you paid for it.</p>
        <h2>Law</h2>
        <p>These terms follow the laws of India. Any dispute goes to the courts of Surat, Gujarat.</p>
        <h2>Contact</h2>
        <p>Questions? Message us on WhatsApp: <a href={wa} target="_blank" rel="noopener">{phone}</a></p>
      </>)}
    </Legal>
  );
}
