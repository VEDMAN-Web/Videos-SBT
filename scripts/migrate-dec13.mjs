// Dec 13 2026 content update: before/after pairs, review fields, monthly-first pricing, 24/7 wording.
// Old wording is only replaced where it still says US hours / 16 hrs / night shifts.
// Run on the server: node --env-file=.env.production scripts/migrate-dec13.mjs
import mongoose from "mongoose";

const OLD = /US hours|US workday|US time zones|16 hrs|night shift|daytime|Up to 16/i;
const NEW = {
  hero: { badge: "24/7 team: we edit while you sleep" },
  proof: { "cards.3.text": "Team online, every time zone" },
  comparison: { "rows.2.us": "24/7 team", bannerSmall: "Two dedicated editors, 80 hrs a week, from a 24/7 team" },
  how: {
    intro: "Our team works 24/7. Send your footage before you log off, and your edit is ready when you wake up.",
    shiftLabel: "The overnight handover",
    shiftNote: "Our team works 24/7, so someone always answers on WhatsApp.",
  },
  cta: { intro: "Tell us what you post and where. A real editor replies on WhatsApp or email within a few hours, any time of day." },
};
const PLANS = [
  { name: "Starter", bestFor: "posting a few times a week", price: "$249 to $399", unit: "per month", featured: false, color: "#0369A1",
    points: ["About 12-20 short videos a month", "Captions, music, colour and sound", "Your own style guide", "Cancel anytime"], metaLabel: "Billing", metaValue: "Monthly, in USD", cta: "Start with Starter" },
  { name: "Growth", bestFor: "brands and creators posting daily", price: "$599 to $899", unit: "per month", featured: true, color: "#6D28D9", badge: "Most popular",
    points: ["Everything in Starter", "Priority queue", "Thumbnails included", "Long-to-short repurposing"], metaLabel: "Billing", metaValue: "Monthly, in USD", cta: "Choose Growth" },
];
const OTHER = [
  { name: "Pay per video", bestFor: "launches and one-off videos", price: "$15 to $150", unit: "per video",
    rows: [["Reel, Short or TikTok", "$15 to $35"], ["AI UGC ad", "$40 to $90"], ["YouTube or podcast", "$60 to $150"]], cta: "Order a video" },
  { name: "Dedicated editor", bestFor: "agencies and daily content", price: "$6 to $8", unit: "per hour",
    rows: [["1 editor · 40 hrs a week", "$1,040 to $1,390 per month"], ["2 editors · 80 hrs a week", "$2,080 to $2,770 per month"]], cta: "Hire my editor" },
];
const BLANK_PAIR = { caption: "", shape: "horizontal", beforeLabel: "Before · raw clip", beforeVideoUrl: "", beforeImage: "", beforeNotes: ["", ""], afterLabel: "After · our edit", afterVideoUrl: "", afterImage: "", afterResult: "", afterNotes: ["", ""] };
const FAQ = { q: "When is your team online?", a: "Around the clock. Our team works 24/7, so someone answers on WhatsApp during your workday, and your edits keep moving while you sleep." };

const get = (o, p) => p.split(".").reduce((x, k) => (x == null ? undefined : x[k]), o);
const set = (o, p, v) => { const ks = p.split("."); const last = ks.pop(); const t = ks.reduce((x, k) => x?.[k], o); if (t) t[last] = v; };
const log = [];

await mongoose.connect(process.env.MONGODB_URI);
const sections = mongoose.connection.db.collection("sections");
const settings = mongoose.connection.db.collection("settings");

for (const doc of await sections.find().toArray()) {
  const c = doc.content || {}; let touched = false;
  for (const [path, next] of Object.entries(NEW[doc.key] || {})) {
    const cur = get(c, path);
    if (typeof cur === "string" && OLD.test(cur)) { set(c, path, next); touched = true; log.push(`${doc.key}.${path}`); }
  }
  if (doc.key === "hero") (c.audiences || []).forEach((a, i) => { if (typeof a.sub === "string" && /works your US hours/.test(a.sub)) { a.sub = a.sub.replace("works your US hours", "works 24/7"); touched = true; log.push(`hero.audiences.${i}.sub`); } });
  if (doc.key === "how" && (c.shifts || []).some((s) => /India/.test(s.india || ""))) { c.shifts = [{ city: "You send at 6 PM New York", india: "we edit while you sleep" }, { city: "You wake up", india: "ready by your 9 AM" }]; touched = true; log.push("how.shifts"); }
  if (doc.key === "faq") (c.items || []).forEach((it, i) => { if (OLD.test(`${it.q} ${it.a}`)) { c.items[i] = { ...FAQ }; touched = true; log.push(`faq.items.${i}`); } });
  if (doc.key === "beforeAfter" && !Array.isArray(c.pairs)) {
    for (const k of ["image", "beforeLabel", "afterLabel", "afterViews", "caption", "captionHighlight", "beforeNotes", "afterNotes"]) delete c[k];
    c.pairs = [{ ...BLANK_PAIR }]; touched = true; log.push("beforeAfter -> pairs (empty, section hidden until filled)");
  }
  if (doc.key === "reviews") (c.items || []).forEach((r, i) => {
    if ("who" in r || "what" in r) { c.items[i] = { quote: r.quote, name: "", role: r.who || "", company: "", country: "", project: r.what || "", stars: 5, source: "Upwork", sourceLink: "", photoImage: "", logoImage: "" }; touched = true; log.push(`reviews.items.${i}`); }
  });
  if (doc.key === "pricing" && !Array.isArray(c.otherPlans)) { c.plans = PLANS; c.otherPlans = OTHER; c.otherLabel = "Other ways to work with us"; touched = true; log.push("pricing plans -> Starter, Growth + other ways"); }
  if (touched) await sections.updateOne({ _id: doc._id }, { $set: { content: c } });
}

const cov = await settings.findOne({ key: "coverage" });
if (cov && /16 hrs/i.test(String(cov.value))) { await settings.updateOne({ _id: cov._id }, { $set: { value: "24/7" } }); log.push("settings.coverage"); }
const seo = await settings.findOne({ key: "seoDescription" });
if (seo && OLD.test(String(seo.value))) { await settings.updateOne({ _id: seo._id }, { $set: { value: String(seo.value).replace(/in your US hours/i, "by a 24/7 team") } }); log.push("settings.seoDescription"); }

const posts = await mongoose.connection.db.collection("posts").find({ html: OLD }, { projection: { slug: 1 } }).toArray();
console.log(`changed: ${log.length}\n${log.join("\n")}`);
if (posts.length) console.log(`blog posts still mentioning US hours: ${posts.map((p) => p.slug).join(", ")}`);
await mongoose.disconnect();
