import type { Metadata } from "next";
import Legal from "@/components/site/Legal";

export const metadata: Metadata = {
  title: "Privacy policy | SparkBeta Videos",
  description: "How SparkBeta Videos collects, uses and protects the details you send through our free edit form, WhatsApp and booking links.",
  alternates: { canonical: "/privacy" },
  openGraph: { images: ["/samples/showreel.jpg"] },
};

export default function Page() {
  return (
    <Legal title="Privacy policy" updated="December 13, 2026">
      {({ wa, phone, email }) => (<>
        <p>SparkBeta Videos is the video editing service of SparkBeta Tech, based in Surat, Gujarat, India. This policy explains what we collect when you use this website and what we do with it.</p>
        <h2>What we collect</h2>
        <p>When you send the free edit form, we collect your name, email address, WhatsApp number (if you add it), the type of video you need and any footage link you share. If you message us on WhatsApp or book a call, we get the details you share there. Our server also keeps standard technical logs, such as your IP address and browser type, to keep the site secure and stop spam.</p>
        <h2>How we use it</h2>
        <p>We use your details only to reply to you, make your free edit, send quotes and run any project you hire us for. We do not sell your details and we do not add you to mailing lists without asking.</p>
        <h2>Who sees it</h2>
        <p>Your details are seen by our team and stored with the services we use to run the business: our database host (MongoDB Atlas), email, WhatsApp, Google Sheets for lead tracking and Calendly for bookings. To understand how the site is used and to measure our ads, we use the Meta Pixel, Mixpanel and Microsoft Clarity (and Google Analytics if turned on). They record visit data such as pages viewed, clicks, scrolling and the ad or link you came from, under their own policies. When you send a form, your email may be shared with Meta and Mixpanel in a scrambled (hashed) form or linked to your visit so we can match the lead.</p>
        <h2>Your footage</h2>
        <p>Footage you send stays yours. We use it only to edit your video. We will not post it in our portfolio without your written permission.</p>
        <h2>How long we keep it</h2>
        <p>We keep lead details for up to 24 months, or longer while you are a client, then delete them. You can ask us to delete them sooner at any time.</p>
        <h2>Your choices</h2>
        <p>You can ask to see, correct or delete your details, or ask us to stop contacting you. Message us and we will act within 30 days.</p>
        <h2>Contact</h2>
        <p>WhatsApp: <a href={wa} target="_blank" rel="noopener">{phone}</a>{email && <> · Email: <a href={`mailto:${email}`}>{email}</a></>}</p>
      </>)}
    </Legal>
  );
}
