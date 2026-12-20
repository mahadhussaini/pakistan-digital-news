import { NavigationItem, CategoryInfo } from "@/types/news";

export const siteConfig = {
  /** The site's name. Change it here and it updates everywhere. */
  name: "Shahid Ghazali TV",
  nameUrdu: "شاہد غزالی ٹی وی",
  /** Letters shown in the square logo mark and the browser tab icon (src/app/icon.svg). */
  logoMark: "SG",
  tagline: "Independent Journalism, Breaking Coverage & Editorial Depth",
  taglineUrdu: "آزادانہ صحافت، تازہ ترین خبریں اور گہرائی پر مبنی تجزیات",
  description:
    "Shahid Ghazali TV brings verified national and international news, politics, business, sports, culture and analysis in Urdu and English.",
  descriptionUrdu:
    "شاہد غزالی ٹی وی: مصدقہ ملکی و بین الاقوامی خبریں، سیاست، معیشت، کھیل، ثقافت اور تجزیے، اردو اور انگریزی میں۔",
  /**
   * The public address of the site, used for links in the sitemap and link previews.
   * On Vercel it falls back to the project's production address when
   * NEXT_PUBLIC_SITE_URL is not set (set it once you have your own domain).
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  /**
   * Real contact details, set in .env.local. Anything left empty is not shown.
   * When all are empty, the contact page and its links are hidden.
   */
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "",
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || "",
    address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS?.trim() || "",
  },
};

export function hasContactDetails(): boolean {
  const { email, phone, address } = siteConfig.contact;
  return Boolean(email || phone || address);
}

export const categoriesData: CategoryInfo[] = [
  {
    id: "Pakistan",
    slug: "pakistan",
    name: "Pakistan",
    nameUrdu: "پاکستان",
    description: "National updates, federal initiatives, governance, provincial developments, and public affairs.",
    descriptionUrdu: "قومی خبریں، وفاقی و صوبائی پیش رفت، عوامی مسائل اور ریاستی امور۔",
    accentColor: "#064e3b",
  },
  {
    id: "World",
    slug: "world",
    name: "World",
    nameUrdu: "دنیا",
    description: "Geopolitics, diplomatic relations, Middle East, international treaties, and global summits.",
    descriptionUrdu: "عالمی سیاست، سفارتی تعلقات، مشرق وسطیٰ اور بین الاقوامی معاہدات۔",
    accentColor: "#1d4ed8",
  },
  {
    id: "Politics",
    slug: "politics",
    name: "Politics",
    nameUrdu: "سیاست",
    description: "Parliamentary debates, election insights, policy reforms, and political party developments.",
    descriptionUrdu: "پارلیمانی مباحث، انتخابی سرگرمیاں، سیاسی جماعتوں کی حکمت عملی اور حکومتی پالیسیاں۔",
    accentColor: "#b91c1c",
  },
  {
    id: "Business",
    slug: "business",
    name: "Business & Economy",
    nameUrdu: "کاروبار و معیشت",
    description: "Pakistan Stock Exchange (PSX), State Bank policies, industry, energy, trade, and economic indicators.",
    descriptionUrdu: "پاکستان اسٹاک ایکسچینج، اسٹیٹ بینک کی مانیٹری پالیسی، تجارت، زراعت اور مالیاتی تجزیات۔",
    accentColor: "#047857",
  },
  {
    id: "Sports",
    slug: "sports",
    name: "Sports",
    nameUrdu: "کھیل",
    description: "Pakistan Cricket, PSL, Hockey revival, Football, and premier national sporting events.",
    descriptionUrdu: "کرکٹ، پی ایس ایل، ہاکی، فٹ بال اور ملکی و بین الاقوامی کھیلوں کے مقابلے۔",
    accentColor: "#0284c7",
  },
  {
    id: "Entertainment",
    slug: "entertainment",
    name: "Entertainment",
    nameUrdu: "انٹرٹینمنٹ",
    description: "Pakistani cinema, television drama, literary festivals, music, arts, and cultural heritage.",
    descriptionUrdu: "پاکستانی ڈرامے، فلم، ادبی میلے، موسیقی، فنون اور ثقافتی تقریبات۔",
    accentColor: "#7c3aed",
  },
  {
    id: "Technology",
    slug: "technology",
    name: "Technology",
    nameUrdu: "ٹیکنالوجی",
    description: "Pakistani IT exports, startup ecosystem, artificial intelligence, telecom, and digital governance.",
    descriptionUrdu: "آئی ٹی برآمدات، پاکستانی اسٹارٹ اپس، مصنوعی ذہانت، ٹیلی کام اور ڈیجیٹل پاکستان۔",
    accentColor: "#0891b2",
  },
  {
    id: "Opinion",
    slug: "opinion",
    name: "Opinions & Columns",
    nameUrdu: "کالم و آراء",
    description: "Expert op-eds, scholarly commentary, historical reflections, and independent perspectives.",
    descriptionUrdu: "ممتاز دانشوروں، صحافیوں اور محققین کے تجزیاتی کالم اور فکر انگیز مضامین۔",
    accentColor: "#b45309",
  },
  {
    id: "HistoryBlogs",
    slug: "history-blogs",
    name: "History & Blogs",
    nameUrdu: "تاریخ و بلاگ",
    description: "Architectural heritage of the Indus Valley, Mughal monuments, regional histories, and thought pieces.",
    descriptionUrdu: "وادی سندھ کی تاریخ، تاریخی مقامات، آثار قدیمہ اور علمی مضامین۔",
    accentColor: "#475569",
  },
];

export const mainNavigation: NavigationItem[] = [
  { slug: "home", label: "Home", labelUrdu: "صفحہ اول", href: "/" },
  { slug: "latest", label: "Latest News", labelUrdu: "تازہ ترین", href: "/category/pakistan" },
  { slug: "pakistan", label: "Pakistan", labelUrdu: "پاکستان", href: "/category/pakistan", category: "Pakistan" },
  { slug: "world", label: "World", labelUrdu: "دنیا", href: "/category/world", category: "World" },
  { slug: "politics", label: "Politics", labelUrdu: "سیاست", href: "/category/politics", category: "Politics" },
  { slug: "business", label: "Business", labelUrdu: "کاروبار", href: "/category/business", category: "Business" },
  { slug: "sports", label: "Sports", labelUrdu: "کھیل", href: "/category/sports", category: "Sports" },
  { slug: "entertainment", label: "Entertainment", labelUrdu: "انٹرٹینمنٹ", href: "/category/entertainment", category: "Entertainment" },
  { slug: "technology", label: "Technology", labelUrdu: "ٹیکنالوجی", href: "/category/technology", category: "Technology" },
  { slug: "opinion", label: "Opinions", labelUrdu: "کالم", href: "/category/opinion", category: "Opinion" },
  { slug: "history-blogs", label: "History & Blogs", labelUrdu: "تاریخ۔بلاگ", href: "/category/history-blogs", category: "HistoryBlogs" },
  { slug: "contact", label: "Contact", labelUrdu: "رابطہ", href: "/contact" },
];
