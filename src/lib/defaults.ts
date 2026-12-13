// Default content. Used to seed the database and as a fallback when the database is empty or unreachable.
// Every value here is editable from the admin panel once seeded.

export type SectionKey =
  | "hero" | "proof" | "work" | "beforeAfter" | "services" | "comparison"
  | "pricing" | "how" | "reviews" | "faq" | "cta";

export const SECTION_LABELS: Record<SectionKey, string> = {
  hero: "Hero", proof: "Proof cards", work: "The work (carousels)", beforeAfter: "Before/after",
  services: "Services", comparison: "Comparison table", pricing: "Pricing", how: "How it works",
  reviews: "Client reviews", faq: "FAQ", cta: "Free edit form",
};

export const DEFAULT_ORDER: SectionKey[] = ["hero", "proof", "work", "beforeAfter", "services", "comparison", "pricing", "how", "reviews", "faq", "cta"];

export const DEFAULT_SETTINGS = {
  whatsappNumber: "+91 81550 70805",
  whatsappMessage: "Hi SparkBeta Videos! I saw your site and I'd like my first video edit free. Here's what I need edited:",
  bookingUrl: "https://calendly.com/myofficework3696/30min",
  alertEmail: "hfzshk8155@gmail.com",
  sheetUrl: "",
  projects: "7,369+",
  rating: "5.0",
  turnaround: "24-48 hrs",
  coverage: "24/7",
  xmasPopup: "on",
  carouselSeconds: 3,
  seoTitle: "SparkBeta Videos | Dedicated Video Editors for Brands and Creators",
  seoDescription: "Hire a dedicated video editor from $6 to $8/hr. Reels, TikToks, YouTube, podcasts and AI UGC ads edited overnight by a 24/7 team. First edit free.",
  gaId: "",
  pixelId: "",
  categories: [
    { id: "ads", label: "Video ads" }, { id: "ugc", label: "UGC & AI" }, { id: "reels", label: "Reels & TikToks" },
    { id: "youtube", label: "YouTube & podcasts" }, { id: "saas", label: "SaaS demos" }, { id: "estate", label: "Real estate" },
  ] as { id: string; label: string }[],
};
export type Settings = typeof DEFAULT_SETTINGS;

export const DEFAULT_SECTIONS: Record<SectionKey, Record<string, unknown>> = {
  hero: {
    badge: "24/7 team: we edit while you sleep",
    audiences: [
      { label: "Brands", start: "Video editing that", stopWord: "STOPS", middle: "the scroll and", highlight: "wins the click.", sub: "Hook-tested UGC ads, VSLs and Meta & TikTok creatives, edited overnight by your own team. Built for watch time, clicks and lower ad costs." },
      { label: "Creators", start: "Edits that", middle: "the scroll and", highlight: "stack the views.", sub: "Reels, Shorts, TikToks and YouTube videos cut for retention, captioned and back on your phone by morning. Your style, every time." },
      { label: "Businesses", start: "Videos that", middle: "the scroll and", highlight: "fill your inbox.", sub: "Promos, product demos and explainers that turn viewers into calls and sales, edited by a team that works 24/7." },
    ],
    stopWord: "STOP",
    primaryCta: "Get my free edit",
    whatsappCta: "WhatsApp us",
    callCta: "Book a call",
    trustFree: "First edit free, no card",
    showreelImage: "/samples/showreel.jpg",
    showreelVideoUrl: "",
    showreelViews: "1.2M views",
    showreelLabel: "Watch the 2026 showreel · 1:12",
    phoneImage: "/samples/ugc.jpg",
    phoneViews: "2.1M",
    phoneLikes: "48.2K",
    phoneComments: "1.3K",
    phoneShares: "9.6K",
    phoneCaption: "okay, this serum is",
    phoneHighlight: "unreal",
    ctrLabel: "Click-through rate", ctrValue: "3.8%", ctrDelta: "▲ 2.4x",
    engagementLabel: "Engagement rate", engagementValue: "8.7%", engagementDelta: "▲ 3.1x",
  },
  proof: {
    cards: [
      { title: "{projects}", text: "Projects delivered" },
      { title: "{rating}/5", text: "Average client rating" },
      { title: "{turnaround}", text: "Short-form turnaround" },
      { title: "{coverage}", text: "Team online, every time zone" },
    ],
    platformsLabel: "Edited for every feed",
    platforms: ["Instagram Reels", "TikTok", "YouTube", "YouTube Shorts", "Facebook", "Meta Ads", "LinkedIn", "X", "Snapchat", "Pinterest"],
  },
  work: {
    eyebrow: "The work", heading: "Thumb-stopping edits,", highlight: "measured in views.",
    intro: "Every video is cut around three numbers: views, watch time and clicks. Tap any video to play it.",
    verticalTitle: "Reels, TikToks & ads", verticalNote: "Vertical 9:16, built for the scroll",
    horizontalTitle: "YouTube, podcasts & demos", horizontalNote: "Widescreen 16:9, built for watch time",
    galleryLink: "See the full gallery",
  },
  beforeAfter: {
    eyebrow: "Before/after", heading: "Raw footage in.", highlight: "Scroll-stopper out.",
    intro: "Same clip, same person. The edit adds a hook in the first second, captions, colour, B-roll and sound, so people keep watching.",
    pairs: [
      { caption: "YouTube talking head", shape: "horizontal", beforeLabel: "Before · raw clip", beforeVideoUrl: "", beforeImage: "/samples/ba/youtube-before.jpg", beforeNotes: ["Flat camera colour", "No captions", "Wide, static frame"],
        afterLabel: "After · our edit", afterVideoUrl: "", afterImage: "/samples/ba/youtube-after.jpg", afterResult: "", afterNotes: ["Punch-in on the face", "Captions that keep people watching", "Colour and sound fixed"] },
      { caption: "UGC skincare ad for Meta and TikTok", shape: "vertical", beforeLabel: "Before · phone clip", beforeVideoUrl: "", beforeImage: "/samples/ba/ugc-before.jpg", beforeNotes: ["Washed-out phone footage", "No hook", "No captions"],
        afterLabel: "After · our edit", afterVideoUrl: "", afterImage: "/samples/ba/ugc-after.jpg", afterResult: "", afterNotes: ["Hook in the first second", "Bold captions", "Warm, clean colour"] },
      { caption: "Podcast episode to short clip", shape: "horizontal", beforeLabel: "Before · 1 hr recording", beforeVideoUrl: "", beforeImage: "/samples/ba/podcast-before.jpg", beforeNotes: ["Hour-long wide shot", "Grey, flat colour"],
        afterLabel: "After · our edit", afterVideoUrl: "", afterImage: "/samples/ba/podcast-after.jpg", afterResult: "", afterNotes: ["Best 30 seconds pulled out", "Name tag and captions", "Colour graded"] },
    ],
  },
  services: {
    eyebrow: "What we edit", heading: "Every format", highlight: "your feed needs.",
    intro: "One team covers ads, organic content and long-form, so your brand looks the same everywhere you post.",
    items: [
      { icon: "user", title: "AI UGC & spokesperson ads", text: "Realistic AI creators that sell, with no shoot or talent fees." },
      { icon: "megaphone", title: "Meta & TikTok ad creatives", text: "Several hook versions per ad, so you find the winner fast." },
      { icon: "trend", title: "VSLs (video sales letters)", text: "Sales videos paced to hold attention all the way to the offer." },
      { icon: "phone", title: "Reels, Shorts & TikToks", text: "Cuts, captions and hooks built for watch time and shares." },
      { icon: "youtube", title: "YouTube & podcasts", text: "Full episodes plus clips that pull new viewers in." },
      { icon: "monitor", title: "SaaS & product demos", text: "Walkthroughs that turn website visitors into sign-ups." },
      { icon: "layers", title: "Motion graphics & explainers", text: "2D animation that makes your offer clear in 60 seconds." },
      { icon: "home", title: "Real estate, events & promos", text: "Tours and highlights that get listings seen and shared." },
    ],
  },
  comparison: {
    eyebrow: "The math", heading: "Pay for great editing,", highlight: "not a US zip code.",
    intro: "Your editor uses the same tools as US editors: Premiere Pro, After Effects, DaVinci Resolve and the latest AI video tools. Only the price changes.",
    columns: ["US freelance editor", "US editing agency", "SparkBeta Videos"],
    rows: [
      { label: "Hourly cost", a: "$30 to $50/hr", b: "$350 to $995/mo plans", us: "$6 to $8/hr" },
      { label: "Full-time editor, 40 hrs/wk", a: "$5,200 to $8,700/mo", b: "Capped by plan limits", us: "$1,040 to $1,390/mo" },
      { label: "Editor online in your hours", a: "Depends on the person", b: "Usually office hours", us: "24/7 team" },
      { label: "Talk to your editor directly", a: "Email and DMs", b: "Through a ticket queue", us: "Your own WhatsApp group" },
      { label: "Try before you pay", a: "Paid test project", b: "Sign up first", us: "First edit free, no card" },
    ],
    bannerSmall: "Two dedicated editors, 80 hrs a week, from a 24/7 team",
    bannerBig: "$2,080 to $2,770 a month",
    bannerCta: "See pricing",
    footnote: "US prices are typical published ranges, Dec 2026. Full-time = 40 hrs a week.",
  },
  pricing: {
    eyebrow: "Pricing", heading: "Start free.", highlight: "Scale when the views come.",
    intro: "Try one edit free, then pick how you want to work. Prices are in USD, and your final quote depends on video length and edit style.",
    freeTitle: "Your first edit is free",
    freePoints: ["One video, up to 60 seconds", "Back in 24-48 hrs", "No card, no contract", "Keep it either way"],
    freeCta: "Claim my free edit",
    plans: [
      { name: "Starter", bestFor: "posting a few times a week", price: "$249 to $399", unit: "per month", featured: false, color: "#0369A1",
        points: ["About 12-20 short videos a month", "Captions, music, colour and sound", "Your own style guide", "Cancel anytime"], metaLabel: "Billing", metaValue: "Monthly, in USD", cta: "Start with Starter" },
      { name: "Growth", bestFor: "brands and creators posting daily", price: "$599 to $899", unit: "per month", featured: true, color: "#6D28D9", badge: "Most popular",
        points: ["Everything in Starter", "Priority queue", "Thumbnails included", "Long-to-short repurposing"], metaLabel: "Billing", metaValue: "Monthly, in USD", cta: "Choose Growth" },
    ],
    otherLabel: "Other ways to work with us",
    otherPlans: [
      { name: "Pay per video", bestFor: "launches and one-off videos", price: "$15 to $150", unit: "per video",
        rows: [["Reel, Short or TikTok", "$15 to $35"], ["AI UGC ad", "$40 to $90"], ["YouTube or podcast", "$60 to $150"]], cta: "Order a video" },
      { name: "Dedicated editor", bestFor: "agencies and daily content", price: "$6 to $8", unit: "per hour",
        rows: [["1 editor · 40 hrs a week", "$1,040 to $1,390 per month"], ["2 editors · 80 hrs a week", "$2,080 to $2,770 per month"]], cta: "Hire my editor" },
    ],
    includesLabel: "Every plan includes",
    includes: ["Captions", "Royalty-free music", "Colour grade", "Sound clean-up", "9:16, 1:1 and 16:9 files", "WhatsApp support"],
  },
  how: {
    eyebrow: "How it works", heading: "Send it tonight.", highlight: "Post it tomorrow.",
    intro: "Our team works 24/7. Send your footage before you log off, and your edit is ready when you wake up.",
    steps: [
      { title: "Drop your footage", text: "Share a Drive, Dropbox or WeTransfer link and one video you love." },
      { title: "We cut for views", text: "Hook first, then captions, music, B-roll and motion." },
      { title: "You review", text: "Leave timestamped notes. Revisions are included." },
      { title: "Post and track", text: "Send us your views and clicks. We tune the next edit to beat them." },
    ],
    shiftLabel: "The overnight handover",
    shifts: [{ city: "You send at 6 PM New York", india: "we edit while you sleep" }, { city: "You wake up", india: "ready by your 9 AM" }],
    shiftNote: "Our team works 24/7, so someone always answers on WhatsApp.",
  },
  reviews: {
    eyebrow: "Client reviews", heading: "Rated 5.0 by", highlight: "the people we edit for.",
    items: [
      { quote: "…quick to make changes and always willing to help! Ads are live and we had a great experience.", name: "", role: "Brand client", company: "", country: "", project: "AI video ads for Meta", stars: 5, source: "Upwork", sourceLink: "", photoImage: "", logoImage: "" },
      { quote: "Great communication, timeliness, overall, very pleased with the experience!", name: "", role: "Creator client", company: "", country: "", project: "3-4 Instagram Reels a week", stars: 5, source: "Upwork", sourceLink: "", photoImage: "", logoImage: "" },
      { quote: "Easy to work with and very responsive.", name: "", role: "Education client", company: "", country: "", project: "Interview video edit", stars: 5, source: "Upwork", sourceLink: "", photoImage: "", logoImage: "" },
    ],
  },
  faq: {
    eyebrow: "FAQ", heading: "Questions", highlight: "before you send a clip.",
    intro: "Don't see yours?",
    items: [
      { q: "Is the first edit really free?", a: "Yes. Send one clip and we edit up to 60 seconds of final video in your style. No card, no contract, and the video is yours to keep." },
      { q: "How fast do I get my edits?", a: "Short-form edits come back in 24-48 hours. For long-form, we confirm a delivery date before we start." },
      { q: "When is your team online?", a: "Around the clock. Our team works 24/7, so someone answers on WhatsApp during your workday, and your edits keep moving while you sleep." },
      { q: "How do you make videos get more views?", a: "We open with a hook in the first second, add captions for silent viewers, cut dead air and end on a clear call to action. Share your analytics and we adjust each new edit." },
      { q: "How do I send my footage?", a: "Share a Google Drive, Dropbox or WeTransfer link. Large files are fine." },
      { q: "What does \"dedicated editor\" mean?", a: "One editor works only on your videos for 40 hours a week, or two editors for 80. They learn your style and join your WhatsApp group." },
      { q: "How do I pay?", a: "We invoice in USD before work starts. Message us on WhatsApp for the payment options that suit you." },
      { q: "Can I cancel anytime?", a: "Yes. Monthly plans and dedicated editors can be cancelled before your next billing month." },
    ],
  },
  cta: {
    eyebrow: "Your free edit", heading: "Send one clip.", highlight: "Judge us on the edit.",
    intro: "Tell us what you post and where. A real editor replies on WhatsApp or email within a few hours, any time of day.",
    points: ["Back in 24-48 hours", "Cut for views, watch time and clicks", "Yours to keep, even if you don't hire us"],
    needs: ["Reels, Shorts or TikToks", "Video ads (UGC, Meta, TikTok)", "YouTube or podcast", "A dedicated editor", "Something else"],
    button: "Get my free edit",
    note: "No card needed. We never share your details.",
  },
};

export type VideoSeed = {
  slug: string; title: string; format: "vertical" | "horizontal"; categories: string[]; platformTag: string; duration: string;
  caption?: string; highlight?: string; highlightColor?: string; metrics: string[]; thumbnailUrl: string; onHome: boolean; order: number;
  seoTitle?: string; seoDescription?: string;
};

export const VIDEO_CATEGORIES = DEFAULT_SETTINGS.categories;

export const DEFAULT_VIDEOS: VideoSeed[] = [
  { slug: "skincare-launch-ad", title: "Skincare launch ad", format: "vertical", categories: ["ads", "ugc"], platformTag: "Meta ad", duration: "0:28", caption: "okay, this serum is", highlight: "unreal", highlightColor: "#FDE047", metrics: ["1.2M views", "♥ 84K", "3.9% CTR"], thumbnailUrl: "/samples/ugc.jpg", onHome: true, order: 1 },
  { slug: "earbuds-unboxing-ad", title: "Earbuds unboxing ad", format: "vertical", categories: ["ads"], platformTag: "TikTok ad", duration: "0:15", caption: "3 hooks tested,", highlight: "1 winner", highlightColor: "#A7F3D0", metrics: ["860K views", "♥ 41K", "4.2% CTR"], thumbnailUrl: "/samples/earbuds.jpg", onHome: true, order: 2 },
  { slug: "fitness-coach-reel", title: "Fitness coach Reel", format: "vertical", categories: ["reels"], platformTag: "Instagram Reel", duration: "0:42", caption: "3 moves for a", highlight: "stronger core", highlightColor: "#F9A8D4", metrics: ["2.4M views", "♥ 190K", "12K shares"], thumbnailUrl: "/samples/fitness.jpg", onHome: true, order: 3 },
  { slug: "ai-service-explainer", title: "AI service explainer", format: "vertical", categories: ["ugc", "ads"], platformTag: "AI spokesperson", duration: "0:35", caption: "your business,", highlight: "in 30 seconds", highlightColor: "#C4B5FD", metrics: ["540K views", "38% hook rate", "3.1% CTR"], thumbnailUrl: "/samples/spokes.jpg", onHome: true, order: 4 },
  { slug: "restaurant-tiktok", title: "Restaurant TikTok", format: "vertical", categories: ["reels"], platformTag: "TikTok", duration: "0:31", caption: "the dish everyone", highlight: "orders twice", highlightColor: "#FDC8A0", metrics: ["1.8M views", "♥ 150K", "9K saves"], thumbnailUrl: "/samples/chef.jpg", onHome: true, order: 5 },
  { slug: "podcast-episode-clips", title: "Podcast episode + 6 clips", format: "horizontal", categories: ["youtube"], platformTag: "YouTube", duration: "24:10", metrics: ["310K views", "62% avg retention"], thumbnailUrl: "/samples/podcast.jpg", onHome: true, order: 6 },
  { slug: "saas-dashboard-walkthrough", title: "SaaS dashboard walkthrough", format: "horizontal", categories: ["saas"], platformTag: "Product demo", duration: "1:45", metrics: ["95K views", "7.4% click to sign-up"], thumbnailUrl: "/samples/saas.jpg", onHome: true, order: 7 },
  { slug: "luxury-listing-tour", title: "Luxury listing tour", format: "horizontal", categories: ["estate"], platformTag: "Property tour", duration: "2:05", metrics: ["220K views", "4.8K saves"], thumbnailUrl: "/samples/estate.jpg", onHome: true, order: 8 },
  { slug: "talking-head-explainer", title: "Talking-head explainer", format: "horizontal", categories: ["youtube"], platformTag: "YouTube", duration: "12:48", metrics: ["480K views", "58% avg retention"], thumbnailUrl: "/samples/youtube.jpg", onHome: true, order: 9 },
];

export const BLOG_TOPICS = ["Hooks", "Editing", "Ads", "YouTube", "Growth"];

export type PostSeed = { slug: string; title: string; excerpt: string; coverUrl: string; topic: string; tags: string[]; readMinutes: number; publishedAt: string; featured: boolean; html: string; seoTitle: string; seoDescription: string; focusKeyword: string };

const p = (...paras: string[]) => paras.map((t) => (t.startsWith("<") ? t : `<p>${t}</p>`)).join("");

export const DEFAULT_POSTS: PostSeed[] = [
  { slug: "hooks-that-stop-the-scroll", title: "The first second decides everything: 9 hooks that stop the scroll", excerpt: "The openings our editors use most on ads and Reels, with a before and after for each one. Steal them for your next video.", coverUrl: "/samples/showreel.jpg", topic: "Hooks", tags: ["hooks", "meta ads", "reels"], readMinutes: 8, publishedAt: "2026-12-10", featured: true,
    seoTitle: "9 Video Hooks That Stop the Scroll (With Examples)", seoDescription: "The first second decides if people keep watching. Here are 9 hooks our editors use on ads and Reels, with a before and after for each.", focusKeyword: "video hooks",
    html: p("Most viewers decide in the first second whether your video is worth their time. If the opening frame doesn't give them a reason to stay, the rest of your edit never gets watched.", "<h2>1. Open on the result</h2>", "Show the after before the before. A finished kitchen, a glowing face, a dashboard full of sign-ups. Then rewind and explain how you got there.", "<h2>2. Say the number out loud</h2>", "\"We cut our ad cost by 40% with one change\" beats \"here's a tip\". Specific numbers stop thumbs.") },
  { slug: "ugc-vs-ai-ugc-ads", title: "UGC vs AI UGC ads: which one wins in 2026?", excerpt: "We ran both formats side by side for skincare, apps and food brands. Here is where each one earns the click.", coverUrl: "/samples/ugc.jpg", topic: "Ads", tags: ["ugc", "ai ugc"], readMinutes: 6, publishedAt: "2026-12-08", featured: false,
    seoTitle: "UGC vs AI UGC Ads: Which Wins in 2026?", seoDescription: "Real creators or AI creators? Where each ad format earns the click, and when to use both.", focusKeyword: "ai ugc ads", html: p("Real creators bring trust. AI creators bring speed and volume. Most brands need both.") },
  { slug: "captions-watch-time", title: "Why captions add watch time on silent feeds", excerpt: "Most people scroll with the sound off. Captions are the cheapest way to keep them watching past second three.", coverUrl: "/samples/fitness.jpg", topic: "Editing", tags: ["captions"], readMinutes: 4, publishedAt: "2026-12-05", featured: false,
    seoTitle: "Why Captions Add Watch Time on Silent Feeds", seoDescription: "Most people scroll with sound off. How captions keep them watching past second three.", focusKeyword: "video captions", html: p("Captions turn a silent scroll into a read. Big, high-contrast words win.") },
  { slug: "one-podcast-twelve-shorts", title: "How to turn one podcast into 12 Shorts", excerpt: "A simple system for finding the clip-worthy moments in a long episode and cutting them for each platform.", coverUrl: "/samples/podcast.jpg", topic: "YouTube", tags: ["podcast", "shorts"], readMinutes: 7, publishedAt: "2026-12-02", featured: false,
    seoTitle: "How to Turn One Podcast Into 12 Shorts", seoDescription: "A simple system for finding clip-worthy podcast moments and cutting them for every platform.", focusKeyword: "podcast to shorts", html: p("Every episode hides a dozen clips. Here is how we find them.") },
  { slug: "three-second-rule-meta-ads", title: "The 3-second rule for Meta ad creatives", excerpt: "If the hook doesn't land in three seconds, the rest of the ad doesn't matter. How we test hooks before we spend.", coverUrl: "/samples/earbuds.jpg", topic: "Ads", tags: ["meta ads"], readMinutes: 5, publishedAt: "2026-11-28", featured: false,
    seoTitle: "The 3-Second Rule for Meta Ad Creatives", seoDescription: "If the hook doesn't land in three seconds, nothing else matters. How to test hooks before you spend.", focusKeyword: "meta ad creatives", html: p("Three seconds is all you get. Spend your editing time there.") },
  { slug: "brief-your-video-editor", title: "What to send your editor so the first cut lands", excerpt: "Reference videos, brand fonts, a one-line goal: the short brief that saves you two rounds of revisions.", coverUrl: "/samples/youtube.jpg", topic: "Editing", tags: ["brief"], readMinutes: 4, publishedAt: "2026-11-24", featured: false,
    seoTitle: "What to Send Your Video Editor for a Great First Cut", seoDescription: "The short brief that saves two rounds of revisions: references, fonts and a one-line goal.", focusKeyword: "video editing brief", html: p("A good brief is short. Three references, your fonts, one goal.") },
  { slug: "real-estate-reels", title: "Real estate Reels that get listings saved and shared", excerpt: "Pacing, music and the shot order that turns a property tour into a post people send to friends.", coverUrl: "/samples/estate.jpg", topic: "Growth", tags: ["real estate"], readMinutes: 6, publishedAt: "2026-11-20", featured: false,
    seoTitle: "Real Estate Reels That Get Listings Saved and Shared", seoDescription: "Pacing, music and shot order that turn a property tour into a Reel people share.", focusKeyword: "real estate reels", html: p("Lead with the best room. Always.") },
];
