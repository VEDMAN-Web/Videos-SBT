// One-time text clean-up on live content: " / " -> "/" and "$X-Y" -> "$X to $Y". Safe to re-run.
import mongoose from "mongoose";
await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;
const tidy = (t) => t.replace(/ \/ /g, "/").replace(/\$([\d,]+)-([\d,]+)/g, "$$$1 to $$$2");
const fix = (v) => typeof v === "string" ? tidy(v) : Array.isArray(v) ? v.map(fix) : v && typeof v === "object" && !(v instanceof Date) && !v._bsontype ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)])) : v;
let n = 0;
for (const name of ["sections", "settings", "posts", "videos"]) {
  const col = db.collection(name);
  for (const d of await col.find({}).toArray()) {
    const { _id, ...rest } = d;
    const next = fix(rest);
    if (JSON.stringify(next) !== JSON.stringify(rest)) { await col.replaceOne({ _id }, next); n++; }
  }
}
console.log(`fixed ${n} records`);
await mongoose.disconnect();
