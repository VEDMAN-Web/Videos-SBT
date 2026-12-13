// Fills the before/after section with the sample pairs, only if no pair has been filled in yet.
// Run on the server: node --env-file=.env.production scripts/ba-pairs.mjs
import mongoose from "mongoose";
const B = "/samples/ba/";
const pair = (caption, shape, name, bl, bn, an) => ({ caption, shape, beforeLabel: bl, beforeVideoUrl: "", beforeImage: `${B}${name}-before.jpg`, beforeNotes: bn, afterLabel: "After · our edit", afterVideoUrl: "", afterImage: `${B}${name}-after.jpg`, afterResult: "", afterNotes: an });
const PAIRS = [
  pair("YouTube talking head", "horizontal", "youtube", "Before · raw clip", ["Flat camera colour", "No captions", "Wide, static frame"], ["Punch-in on the face", "Captions that keep people watching", "Colour and sound fixed"]),
  pair("UGC skincare ad for Meta and TikTok", "vertical", "ugc", "Before · phone clip", ["Washed-out phone footage", "No hook", "No captions"], ["Hook in the first second", "Bold captions", "Warm, clean colour"]),
  pair("Podcast episode to short clip", "horizontal", "podcast", "Before · 1 hr recording", ["Hour-long wide shot", "Grey, flat colour"], ["Best 30 seconds pulled out", "Name tag and captions", "Colour graded"]),
];
await mongoose.connect(process.env.MONGODB_URI);
const col = mongoose.connection.db.collection("sections");
const doc = await col.findOne({ key: "beforeAfter" });
const filled = (doc?.content?.pairs || []).some((p) => p.beforeImage || p.beforeVideoUrl || p.afterImage || p.afterVideoUrl);
if (!doc) console.log("no beforeAfter row");
else if (filled) console.log("left as edited: pairs already filled");
else { await col.updateOne({ _id: doc._id }, { $set: { "content.pairs": PAIRS, visible: true } }); console.log("before/after pairs added: 3"); }
await mongoose.disconnect();
