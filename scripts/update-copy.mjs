// One-off copy fixes (Dec 2026). Changes a field only if it still holds the old text,
// so anything the team already edited in the admin panel is left alone.
// Run on the server: node --env-file=.env.production scripts/update-copy.mjs
import mongoose from "mongoose";

const P = [
  ["comparison", "bannerSmall", ["Your own full-time editor, 40 hrs a week, in your US hours"], "Two dedicated editors, 80 hrs a week, in your US hours"],
  ["comparison", "bannerBig", ["$1,040-1,390 a month"], "$2,080 to $2,770 a month"],
  ["hero", "audiences.0.start", ["Video Editing that", "Video ads that"], "Video editing that"],
  ["hero", "audiences.0.stopWord", [undefined, ""], "STOPS"],
  ["hero", "audiences.0.highlight", ["win the click."], "wins the click."],
  ["hero", "audiences.0.sub", ["Hook-tested UGC ads, VSLs and Meta & TikTok creatives, edited overnight by your own team. Built for watch time, clicks and cheaper results."], "Hook-tested UGC ads, VSLs and Meta & TikTok creatives, edited overnight by your own team. Built for watch time, clicks and lower ad costs."],
  ["proof", "cards", [[
    { title: "{projects} projects", text: "Ads, Reels, podcasts and demos shipped" },
    { title: "{rating} rating", text: "Average score from our clients" },
    { title: "{turnaround}", text: "Short-form, footage to final cut" },
    { title: "{coverage}", text: "Live editors across US time zones" },
  ]], [
    { title: "{projects}", text: "Projects delivered" },
    { title: "{rating} / 5", text: "Average client rating" },
    { title: "{turnaround}", text: "Short-form turnaround" },
    { title: "{coverage}", text: "Editors live in US hours" },
  ]],
  ["work", "intro", ["We cut every video around three numbers: views, watch time and clicks. These play on a loop, or use the arrows."], "Every video is cut around three numbers: views, watch time and clicks. Tap any video to play it."],
  ["work", "verticalTitle", ["Vertical"], "Reels, TikToks & ads"],
  ["work", "verticalNote", ["Reels, TikToks, Shorts and ads"], "Vertical 9:16, built for the scroll"],
  ["work", "horizontalTitle", ["Horizontal"], "YouTube, podcasts & demos"],
  ["work", "horizontalNote", ["YouTube, podcasts, demos and tours"], "Widescreen 16:9, built for watch time"],
  ["beforeAfter", "afterNotes", [["Viewers stay to 0:21", "Hook in second one", "Captions, colour, B-roll, music"]], ["Viewers stay to 0:21", "Hook in the first second", "Captions, colour, B-roll and music"]],
  ["services", "items.2.title", ["VSLs"], "VSLs (video sales letters)"],
  ["comparison", "intro", ["Your editor uses the same tools US editors use: Premiere Pro, After Effects, DaVinci Resolve and the latest AI video tools. Here is what changes."], "Your editor uses the same tools as US editors: Premiere Pro, After Effects, DaVinci Resolve and the latest AI video tools. Only the price changes."],
  ["comparison", "bannerSmall", ["Swap a full-time US freelancer for a SparkBeta editor"], "Your own full-time editor, 40 hrs a week, in your US hours"],
  ["comparison", "bannerBig", ["Keep $3,800-7,600 a month"], "$1,040-1,390 a month"],
  ["comparison", "bannerCta", ["Hire my editor"], "See pricing"],
  ["pricing", "plans.0.price", ["$15"], "$15-150"],
  ["pricing", "plans.0.unit", ["and up, per video"], "per video"],
  ["pricing", "plans.2.price", ["$249"], "$249-899"],
  ["pricing", "plans.2.unit", ["and up, per month"], "per month"],
  ["how", "intro", ["Your editor works India night shifts, which is your US daytime. You sleep, we cut."], "Your editor works night shifts in India, which is daytime in the US. You sleep, we edit."],
  ["faq", "items.6.a", ["We invoice in USD before work starts. [PAYMENT METHODS]"], "We invoice in USD before work starts. Message us on WhatsApp for the payment options that suit you."],
  ["cta", "intro", ["Tell us what you post and where. A real editor replies on WhatsApp or email within a few hours of your US workday."], "Tell us what you post and where. A real editor replies on WhatsApp or email within a few hours, during your US workday."],
];

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const get = (o, path) => path.split(".").reduce((x, k) => (x == null ? undefined : x[k]), o);
const set = (o, path, v) => { const ks = path.split("."); const last = ks.pop(); ks.reduce((x, k) => x[k], o)[last] = v; };

await mongoose.connect(process.env.MONGODB_URI);
const col = mongoose.connection.db.collection("sections");
let changed = 0, skipped = 0;
for (const [key, path, olds, next] of P) {
  const doc = await col.findOne({ key });
  if (!doc) { skipped++; continue; }
  const cur = get(doc.content, path);
  if (same(cur, next)) continue;
  if (!olds.some((o) => same(o, cur))) { console.log(`left as edited: ${key}.${path}`); skipped++; continue; }
  set(doc.content, path, next);
  await col.updateOne({ _id: doc._id }, { $set: { content: doc.content } });
  changed++;
}
console.log(`updated ${changed} fields, skipped ${skipped}`);
await mongoose.disconnect();
