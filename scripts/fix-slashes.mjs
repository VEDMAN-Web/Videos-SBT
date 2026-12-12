// One-time: turn " / " into "/" in all live text (sections, settings, posts, videos). Safe to re-run.
import mongoose from "mongoose";
await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;
const fix = (v) => typeof v === "string" ? v.replace(/ \/ /g, "/") : Array.isArray(v) ? v.map(fix) : v && typeof v === "object" && !(v instanceof Date) && !v._bsontype ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)])) : v;
let n = 0;
for (const name of ["sections", "settings", "posts", "videos"]) {
  const col = db.collection(name);
  if (!(await db.listCollections({ name }).hasNext())) continue;
  for (const d of await col.find({}).toArray()) {
    const { _id, ...rest } = d;
    const next = fix(rest);
    if (JSON.stringify(next) !== JSON.stringify(rest)) { await col.replaceOne({ _id }, { ...next }); n++; }
  }
}
console.log(`fixed ${n} records`);
await mongoose.disconnect();
