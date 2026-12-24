# Shahid Ghazali TV | شاہد غزالی ٹی وی

A bilingual (Urdu and English) news website with a simple admin panel, built with **Next.js 14 (App Router)**, **TypeScript (Strict Mode)**, and **Tailwind CSS**.

The site's name, Urdu name and logo letters are set in one place: `src/config/site.ts` (plus the `siteName` entries in `src/lib/i18n.ts` and the tab icon `src/app/icon.svg`).

---

## 🌟 Features

### 1. Urdu first, English on demand
- **Urdu is the default language** for the whole site and the admin panel (right-to-left layout, Noto Naskh Arabic font).
- **The language is part of every address:** `/ur/...` for Urdu and `/en/...` for English (for example `/en/news/some-story`). Each language version can be shared, bookmarked and indexed by search engines on its own, and every page tells search engines about its other-language version (`hreflang`).
- One **English / اردو** button in the header opens the same page in the other language. Old addresses without a language (such as `/news/some-story` or `/`) still work: they redirect to the reader's last language, or Urdu. The last language is remembered in a cookie (`sgtv_lang`), which the admin panel also uses for its own language.
- All interface text lives in one dictionary: `src/lib/i18n.ts`.
- If an article has no English text, English readers see the Urdu version instead of an empty page, and the other way round.

### 2. Clean public website
- **Header:** logo, search and language switch, plus a Videos link on larger screens.
- **Menu on phones:** a ☰ button opens a side panel with every category, Videos, Search, From other sources and About. It closes with ✕, Escape, a tap outside, or by choosing a link. On computers the categories are linked from the footer.
- **Home page:** newest story, latest news, the latest videos, and one row per category. Each block is hidden when it has nothing to show.
- **Videos** (`/[lang]/videos` and `/[lang]/videos/[id]`): YouTube videos added in the admin panel. The video page shows the YouTube still image until the visitor presses play; only then is YouTube's player (the privacy-enhanced `youtube-nocookie.com` one) loaded.
- **Category pages** (`/[lang]/category/[slug]`), **article pages** (`/[lang]/news/[slug]`) with WhatsApp share and copy-link, **search** (`/[lang]/search`) and **about** pages.
- **Contact page** (`/[lang]/contact`): shows only the real details you set in `.env.local` (`NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_ADDRESS`). With none set, the page and its footer link are hidden. Set `NEXT_PUBLIC_SITE_URL` to your real web address for the sitemap and link previews.
- SEO: a separate address per language with canonical and `hreflang` links, per-language page titles, Open Graph tags, `NewsArticle` JSON-LD, a `sitemap.xml` listing every page in both languages, and `robots.txt`.

### 3. News from other sources (RSS feeds and FreeNewsApi.io)
- Stories from other Pakistani news sites appear automatically in a separate, clearly labelled **"دیگر ذرائع سے / From other sources"** section on the home page and on `/other-sources`. They never mix with your own articles, categories or search.
- Only the **headline, a short summary (about 220 characters), the image and the source name** are shown. Each story links to the original website; full articles are never copied.
- Readers see stories in the language they chose (Urdu feeds in Urdu, English feeds in English). Stories older than 3 days are dropped, and duplicates are removed.
- Everything is fetched at most **once every 15 minutes** and cached; a feed that is down is simply skipped.
- **Feeds** are listed in `src/config/sources.ts` (Urdu: BBC Urdu, Independent Urdu, Express, Jang, Aaj; English: Dawn, Express Tribune, Geo News, The News, Business Recorder). Add or remove feeds there.
- **FreeNewsApi.io** is switched on by setting `FREENEWSAPI_KEY` in `.env.local` (free key: https://freenewsapi.io/user/register.php). It allows 5,000 requests a day and 2 per second; this app uses about 1,350 a day.
- **Before going live:** FreeNewsApi.io's terms describe the service as being "for research, analysis and development purposes", and each publisher sets its own rules for using its RSS feed. Check these, and remove any source you may not use.

### 4. Simple admin panel (`/admin`)
The admin panel does two things: manage articles and manage videos. There is no dashboard and there are no publishing workflows.

| Action | Where |
|---|---|
| **Read** – list, search and filter by category | `/admin/articles` |
| **Create** – add a new article | `/admin/articles/create` |
| **Update** – edit an article | `/admin/articles/[id]/edit` |
| **Delete** – with a confirmation dialog | Delete button in the list |

The article form has four short sections:
1. **Basics:** category, image link, author name.
2. **Publishing:** publish now, schedule for later, or keep as a draft.
3. **Urdu:** title (required), summary, full article.
4. **English (optional):** title, summary, full article.

The full article is plain text. Leave a blank line between paragraphs, start a line with `## ` for a subheading or `> ` for a quote (end a quote with `> — Name` for attribution). An image can be added with `![caption](https://…)`.

**Publishing:**
- **Publish now** puts the article on the site straight away. Editing an article that is already live keeps its original date.
- **Schedule for later** takes a date and time in Pakistan time. The article appears on the site by itself at that time; nothing needs to be running for it.
- **Draft** keeps the article off the site (home page, categories, search, sitemap). Publishing it later dates it from that moment.
- The article list shows a **Draft** or **Scheduled** label and can be filtered by status. Its view button opens a **preview** of drafts and scheduled articles, which only signed-in admins can see (everyone else gets "page not found", and search engines are told not to index it).

Changes to live articles go on the website right away. Videos are always published immediately.

**Videos** work the same way at `/admin/videos` (list and search, add, edit, delete with confirmation). Paste the link of any YouTube video or live stream (`youtube.com/watch?v=…`, `youtu.be/…`, `/shorts/…`, `/live/…`), then add an Urdu title (required) and optionally an English title and descriptions. The form shows the video's still image as soon as the link is recognised. Only YouTube is supported.

**No sample content.** The site starts with no articles (`src/data/articles.json` is `[]`). Your own articles are only the ones added through the admin panel; outside stories appear separately (see section 3). When there is nothing to show, pages display a short "no news yet" message instead of placeholder stories. The image is optional, and an article without one is shown without an image rather than with a stock photo.

**Sign in:** there is no built-in admin account. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` (a long random string, e.g. from `openssl rand -hex 32`) in `.env.local` (see `.env.example`), then restart the server. Until all three are set, the login page explains this and nobody can sign in. Changing the secret or the email signs everyone out.

Sessions are stored on the server (in Upstash Redis on Vercel, in memory locally, so a dev-server restart signs you out). **Log out** ends the session for real, and **Log out everywhere** in the admin header ends every session on every device. After 5 wrong passwords from one IP address within 15 minutes, further attempts from it are refused until the window passes.

**Images:** pictures are only resized and compressed by the server for hosts listed in `IMAGE_HOSTS` (plus YouTube thumbnails). Images from any other HTTPS site are still shown, loaded directly from that site. All image links, including `![caption](…)` in the article text, must start with `https://`.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 14 (App Router, Server Components) |
| **Language** | TypeScript (strict mode) |
| **Styling** | Tailwind CSS with shared UI classes (`.btn-primary`, `.input`, `.card`, …) in `globals.css` |
| **Icons** | Lucide React |
| **Fonts** | `Noto Naskh Arabic` (Urdu), `Inter` (English) |
| **Storage** | Upstash Redis when configured (live site); otherwise JSON files in `src/data/` (local development). Both behind `src/lib/storage.ts`. The public site reads through a cache (`src/lib/content.ts`) that every admin save clears |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18.17+ or Node.js 20+
- npm or yarn

### Installation

```bash
# 1. Navigate to the project directory
cd shahid-ghazali-tv   # or whatever the project folder is called

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
# Build the production application
npm run build

# Start the production server
npm run start
```

### Deploying to Vercel

Vercel does not let apps write files, so the live site keeps articles and videos in **Upstash Redis** (free tier). Locally, with no Redis settings, the files in `src/data/` are used as before.

**Caching:** the public site does not read storage on every visit. Articles and videos are cached by Next.js, and every save, edit or delete in the admin panel clears that cache, so changes show up on the next page load. The admin panel itself always reads storage directly. If you change the data outside the admin panel (for example by editing Redis by hand), the site can show the old content for up to an hour; saving anything of the same kind (an article or a video) in the admin panel refreshes it sooner. Redeploying does not clear Vercel's data cache.

1. **Import the project:** in Vercel, choose **Add New → Project**, pick this GitHub repository and keep the detected Next.js settings. In **Settings → Git**, make sure the production branch is `master`.
2. **Add storage:** in the project, open **Storage → Create / Connect Database → Upstash (Redis)**, create a free database and connect it to the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically.
3. **Set environment variables** (**Settings → Environment Variables**):
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`: the admin login for the live site. Use a new, strong password, not the one from development.
   - `ADMIN_SESSION_SECRET`: a new long random string, e.g. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
   - Optional: `FREENEWSAPI_KEY`, `NEXT_PUBLIC_CONTACT_*`, and `NEXT_PUBLIC_SITE_URL` once you have your own domain (until then the Vercel address is used).
4. **Redeploy** (Deployments → ⋯ → Redeploy) so the new settings take effect. After that, every push to `master` deploys automatically.

If Redis is missing on Vercel, the public site still works but saving in the admin panel shows an error explaining what to add.

---

## 🔌 Headless CMS & Database Integration Guide

The application uses an asynchronous content-service pattern (`src/lib/content.ts`), cleanly decoupling data fetching from presentation components.

### Connecting to a Headless CMS

#### 1. Sanity CMS
Replace local array queries in `src/lib/content.ts` with GROQ queries:
```ts
import { createClient } from "next-sanity";

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: "production",
  useCdn: true,
  apiVersion: "2024-01-01",
});

export async function getAllArticles() {
  return await client.fetch(`*[_type == "article"] | order(publishedAt desc)`);
}
```

#### 2. Strapi or WordPress REST API
```ts
export async function getAllArticles() {
  const res = await fetch(`${process.env.STRAPI_API_URL}/articles?populate=*`, {
    next: { revalidate: 60 }, // ISR incremental static regeneration
  });
  return (await res.json()).data;
}
```

#### 3. PostgreSQL / Prisma
```ts
import prisma from "@/lib/prisma";

export async function getArticleBySlug(slug: string) {
  return await prisma.article.findUnique({
    where: { slug },
    include: { author: true, category: true },
  });
}
```

---
---

## 📁 Project Directory Structure

```text
src/
├── app/
│   ├── layout.tsx                 # Pass-through; the real root layouts are [lang]/ and admin/
│   ├── not-found.tsx              # 404 for addresses that match no page, in the address's language
│   ├── fonts.ts                   # Fonts shared by both root layouts
│   ├── icon.svg                   # Browser tab icon (SG logo)
│   ├── sitemap.ts, robots.ts
│   ├── [lang]/                    # Public website under /ur/ and /en/
│   │   ├── layout.tsx             # Root layout: lang/dir from the address, header + footer
│   │   ├── not-found.tsx          # 404 for a missing article, video or category
│   │   ├── page.tsx               # Home page
│   │   ├── category/[slug]/page.tsx
│   │   ├── news/[slug]/page.tsx
│   │   ├── videos/page.tsx, videos/[id]/page.tsx
│   │   ├── search/page.tsx
│   │   ├── about/page.tsx
│   │   └── contact/page.tsx
│   ├── admin/                     # Admin panel (login required)
│   │   ├── layout.tsx             # Root layout: language from the cookie; login form when signed out
│   │   ├── articles/              # list, create, [id]/edit
│   │   └── videos/                # list, create, [id]/edit
│   └── api/
│       ├── admin/                 # login, logout, articles and videos CRUD
│       └── articles/search/       # public search endpoint
├── components/
│   ├── layout/                    # SiteHeader, MobileMenu, SiteFooter, LogoMark
│   ├── news/                      # NewsCard, VideoCard, VideoSection, VideoPlayer, external news
│   ├── article/ArticleShare.tsx
│   ├── search/SearchClient.tsx
│   └── admin/                     # AdminHeader, LoginForm, Article/Video list + form, ConfirmDeleteDialog
├── middleware.ts                  # Redirects addresses without /ur/ or /en/; remembers the language
├── context/LanguageContext.tsx    # Current language + switch (other-language address, or cookie in admin)
├── config/site.ts                 # Site info and categories
├── data/                          # articles.json, videos.json: added in the admin panel (start empty)
├── lib/
│   ├── i18n.ts                    # Urdu/English dictionary; localePath() builds /ur/ and /en/ addresses
│   ├── language.ts                # Page language from the address; hreflang links; admin language cookie
│   ├── article-body.ts            # Article text <-> content blocks
│   ├── article-input.ts           # Validates the admin article form
│   ├── video-input.ts, youtube.ts # Validates the video form; reads YouTube links
│   ├── content.ts, search.ts      # Read-only, cached queries for the public site
│   ├── storage.ts                 # JSON file storage (CRUD)
│   └── auth.ts                    # Admin session cookie
└── types/news.ts
```

---

## 📄 License & Attribution

This project is open-sourced under the MIT License. © Shahid Ghazali TV.
