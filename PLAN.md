# SparkBeta Videos: SEO research + build plan

Site: videos.sparkbetatech.com · Designs: the "SparkBeta Videos landing page" canvas (Website page + Admin panel page)

---

## 1. SEO research: what we found

**The head term is hard.** Google's top results for "video editing services" are marketplaces (Upwork, Fiverr) and "best services" listicles (Vimeo, Riverside, Superside, Vidico). A new site will not outrank those for the head term in year one.

**Where we can win:** long-tail searches with buying intent, where each search gets its own page:

| Page type | Example searches | URL |
|---|---|---|
| Service pages | YouTube video editing service, podcast video editing service, UGC ad editing, short-form video editing service, real estate video editing | `/services/youtube-video-editing` etc. |
| Hire / dedicated editor | hire a dedicated video editor, outsource video editing to India, offshore video editor | `/hire-a-video-editor` |
| Pricing | video editing subscription, unlimited video editing price, video editor cost per hour | `/pricing` |
| Comparison | Vidchops alternative, Editor's Connection alternative, unlimited video editing vs freelancer | `/compare/...` |
| Video watch pages | one page per portfolio video (needed for Google video results) | `/work/[slug]` |
| Blog clusters | hooks, captions, Reels, YouTube retention, Meta ad creatives | `/blog/[slug]` |

**Rules Google sets that shape the build:**
- Video results need a **dedicated watch page per video** (a page whose main content is that one video), with VideoObject data, a stable thumbnail URL and an indexable page. A gallery grid alone does not qualify.
- Structured data must match what is visible on the page. Plan: Organization (site-wide), Service (each service page), FAQPage (where FAQs are visible), VideoObject (watch pages), BlogPosting + BreadcrumbList (blog), Review only for real visible reviews.
- Render schema and content on the server (no JS-injected schema).

**Gap in this research:** exact monthly search volumes need a keyword tool. The Ryze/DataForSEO connector is installed but needs a paid plan. With it I can rank the service pages by volume before writing them. Optional.

**Content rules for every page:** one focus keyword, keyword in title / H1 / first paragraph, meta title ≤ 60 chars, description ≤ 160, 2+ internal links, alt text on every image, FAQ block on service pages.

---

## 2. Stack (your usual, inside the $48/mo DigitalOcean cap)

| Part | Choice | Monthly |
|---|---|---|
| App (site + admin + API in one) | Next.js 15 (App Router), TypeScript, Tailwind | - |
| Server | DigitalOcean droplet, 2 GB | $12-18 |
| Database | MongoDB Atlas (free tier) + Mongoose | $0 |
| Videos | Bunny Stream: upload straight from admin, free encoding, fast player | ~$1-5 (Bunny bill) |
| Images (thumbnails, blog covers) | Bunny Storage + CDN | ~$1 (Bunny bill) |
| Email alerts | Resend (free up to 3,000 emails/mo) | $0 |
| Google Sheet sync | Google service account, append a row per lead | $0 |
| **DigitalOcean total** | | **$12-33** (under $48) |

---

## 3. What becomes dynamic (editable in admin)

- **Home page sections**: order (move up/down), show/hide, and every text, button label, number and price in each section.
- **Hero**: headline per audience (Brands / Creators / Businesses), highlighted words, buttons, metric chips.
- **Portfolio**: upload videos, category, format, caption + highlight, numbers (views, likes, CTR), show in home carousel, order, SEO title/description per video (feeds the watch page).
- **Blog**: rich editor (headings, images, video embeds, quotes, links), cover, topic, tags, schedule, featured, SEO panel with live checks and Google preview. (AI assist: not now.)
- **Leads**: inbox with status, notes, timeline; export to Sheet.
- **Settings**: WhatsApp number, booking link, alert email, Sheet link, proof numbers, SEO defaults, Analytics + Meta Pixel IDs.
- Phase 2: **Service pages** and **comparison pages** built from the same section blocks, so you can add new SEO pages without code.

## 4. Data model (MongoDB collections)

- `Section` (key, order, visible, content JSON)
- `Video` (slug, title, format, category, platformTag, duration, caption, highlight, metrics JSON, bunnyVideoId, thumbnailUrl, onHome, order, seoTitle, seoDescription)
- `Post` (slug, title, excerpt, content JSON + HTML, coverUrl, topic, tags, status, publishAt, featured, seoTitle, seoDescription, focusKeyword)
- `Lead` (name, email, whatsapp, need, footageLink, source, status, notes, events JSON)
- `Setting` (key, value)

## 5. Build order (each step has a check before moving on)

1. **Repo + base app**: Next.js, Tailwind tokens from the design (colours, Bricolage Grotesque + Inter, spacing), MongoDB, shared admin login. → check: login works, wrong password is rate-limited.
2. **Public site, pixel-matched**: Home (all sections + carousels), Gallery, Blog list, Blog post, Video watch page. Content from the database with seed data. → check: screenshots at 1440 / 768 / 390 px side by side with the canvas.
3. **Admin**: Dashboard, Page sections, Portfolio (Bunny upload), Blog editor, Leads, Settings. Saving updates the live page instantly. → check: reorder/hide a section, upload a video, publish a post, and see each on the site.
4. **Lead pipeline**: form → database → email + WhatsApp + Google Sheet. → check: one test lead reaches all four.
5. **SEO**: metadata per page, JSON-LD, sitemap.xml + video sitemap, robots.txt, OG images, redirects. → check: Google Rich Results test passes, Lighthouse mobile ≥ 90.
6. **Deploy**: droplet, Nginx, SSL, `videos.sparkbetatech.com`. → check: live, HTTPS, Search Console sitemap submitted.

Screens not designed yet (I'll build them in the same style): blog post page, video watch page, admin login.

## 6. What I need from you

- Where the code goes (new repo under VEDMAN-Web is my suggestion).
- A Bunny.net account (Stream + Storage) and its API keys, set as server environment values (never shared in chat).
- DNS access for sparkbetatech.com to point the `videos` subdomain.
- Your choices on the 4 questions asked in chat.

## 7. Risks

- The views / likes / CTR numbers on the sample thumbnails are made up. Replace with real client numbers before launch (US advertising rules on invented results).
- One shared admin login: if it leaks, anyone can edit the site and read every lead. Mitigation: strong password, login rate-limit, sessions expire after 7 days.
- "7,369+ projects" and "5.0 rating" appear site-wide: keep them provable.
