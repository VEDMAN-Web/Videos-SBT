// Puts the before/after section back to the original two-card layout (one raw picture, one edited picture).
// Run on the server: node --env-file=.env.production scripts/ba-restore.mjs
import mongoose from "mongoose";
const OLD = {
  beforeImage: "/samples/ba/youtube-raw.jpg", afterImage: "/samples/youtube.jpg",
  beforeLabel: "Before · raw clip", afterLabel: "After · our edit", afterViews: "410K views",
  caption: "This one change", captionHighlight: "doubled my views",
  beforeNotes: ["Viewers leave at 0:03", "No captions", "Flat colour and sound"],
  afterNotes: ["Viewers stay to 0:21", "Hook in the first second", "Captions, colour, B-roll and music"],
};
await mongoose.connect(process.env.MONGODB_URI);
const col = mongoose.connection.db.collection("sections");
const doc = await col.findOne({ key: "beforeAfter" });
if (doc) {
  const { pairs, image, ...rest } = doc.content || {};
  await col.updateOne({ _id: doc._id }, { $set: { content: { ...rest, ...OLD } } });
  console.log("before/after restored to the two-card layout");
} else console.log("no beforeAfter row");
await mongoose.disconnect();
