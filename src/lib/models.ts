import mongoose, { Schema, model, models } from "mongoose";

const SectionSchema = new Schema(
  { key: { type: String, required: true, unique: true }, order: { type: Number, default: 0 }, visible: { type: Boolean, default: true }, content: { type: Schema.Types.Mixed, default: {} } },
  { timestamps: true, minimize: false },
);

const VideoSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    format: { type: String, enum: ["vertical", "horizontal"], default: "vertical" },
    categories: { type: [String], default: [] },
    platformTag: String, duration: String, caption: String, highlight: String, highlightColor: { type: String, default: "#FDE047" },
    metrics: { type: [String], default: [] },
    thumbnailUrl: String, bunnyVideoId: String,
    onHome: { type: Boolean, default: true }, published: { type: Boolean, default: true }, order: { type: Number, default: 0 },
    seoTitle: String, seoDescription: String,
  },
  { timestamps: true },
);

const PostSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true }, title: { type: String, required: true }, excerpt: String, coverUrl: String,
    topic: String, tags: { type: [String], default: [] }, html: { type: String, default: "" }, readMinutes: { type: Number, default: 4 },
    status: { type: String, enum: ["draft", "published"], default: "draft" }, publishedAt: Date, featured: { type: Boolean, default: false },
    seoTitle: String, seoDescription: String, focusKeyword: String,
  },
  { timestamps: true },
);

const LeadSchema = new Schema(
  {
    name: String, email: String, whatsapp: String, need: String, footageLink: String, source: { type: String, default: "Free edit form" },
    status: { type: String, enum: ["New", "Contacted", "Booked", "Won", "Lost"], default: "New" }, notes: { type: String, default: "" },
    events: { type: [{ at: Date, text: String }], default: [] },
  },
  { timestamps: true },
);

const SettingSchema = new Schema({ key: { type: String, unique: true }, value: Schema.Types.Mixed }, { timestamps: true });

export const Section = models.Section || model("Section", SectionSchema);
export const Video = models.Video || model("Video", VideoSchema);
export const Post = models.Post || model("Post", PostSchema);
export const Lead = models.Lead || model("Lead", LeadSchema);
export const Setting = models.Setting || model("Setting", SettingSchema);
export { mongoose };
