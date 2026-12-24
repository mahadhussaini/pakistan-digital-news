import type { Language } from "@/types/news";

export const DEFAULT_LANGUAGE: Language = "ur";
export const LANGUAGE_COOKIE = "sgtv_lang";
/** Request header the middleware adds with the language of a /ur/ or /en/ address. */
export const LANGUAGE_HEADER = "x-sgtv-lang";

export const LANGUAGES: readonly Language[] = ["ur", "en"];

export function isLanguage(value: unknown): value is Language {
  return value === "ur" || value === "en";
}

/**
 * A public page's address in one language: localePath("en", "/news/x") is "/en/news/x".
 * `path` is the address without a language, starting with "/".
 */
export function localePath(lang: Language, path = "/"): string {
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

/** Splits "/en/news/x" into its language and the rest ("/news/x"). `lang` is null when the path has none. */
export function splitLocalePath(pathname: string): { lang: Language | null; path: string } {
  const match = pathname.match(/^\/([^/]+)(\/.*)?$/);
  if (match && isLanguage(match[1])) return { lang: match[1], path: match[2] || "/" };
  return { lang: null, path: pathname };
}

export function dirFor(lang: Language): "rtl" | "ltr" {
  return lang === "ur" ? "rtl" : "ltr";
}

/** Pick the Urdu or English variant, falling back to whichever is filled in. */
export function pick(lang: Language, ur?: string, en?: string): string {
  return (lang === "ur" ? ur || en : en || ur) || "";
}

const ur = {
  // Site
  siteName: "شاہد غزالی ٹی وی",
  tagline: "مستند خبریں، آسان انداز میں",
  home: "صفحہ اول",
  latest: "تازہ ترین",
  noNews: "ابھی کوئی خبر شائع نہیں ہوئی۔",
  otherSources: "دیگر ذرائع سے",
  otherSourcesNote:
    "یہ خبریں دیگر نیوز ویب سائٹس سے خودکار طور پر لی گئی ہیں۔ یہاں صرف سرخی اور مختصر خلاصہ دکھایا جاتا ہے؛ مکمل خبر اصل ویب سائٹ پر پڑھیں۔",
  allSources: "تمام ذرائع",
  readAt: "پر پڑھیں",
  noOtherNews: "اس وقت دیگر ذرائع سے کوئی خبر دستیاب نہیں۔",
  more: "مزید",
  viewAll: "سب دیکھیں",
  categories: "زمرے",
  search: "تلاش",
  searchPlaceholder: "خبریں تلاش کریں…",
  searchTitle: "خبریں تلاش کریں",
  allCategories: "تمام زمرے",
  results: "نتائج",
  noResults: "کوئی خبر نہیں ملی۔",
  noResultsHint: "دوسرے الفاظ یا کوئی اور زمرہ آزما کر دیکھیں۔",
  searchError: "تلاش اس وقت دستیاب نہیں۔ کچھ دیر بعد دوبارہ کوشش کریں۔",
  loading: "لوڈ ہو رہا ہے…",
  noArticles: "اس زمرے میں ابھی کوئی خبر نہیں۔",
  storiesCount: "خبریں",
  by: "تحریر:",
  related: "متعلقہ خبریں",
  share: "شیئر کریں",
  copyLink: "لنک کاپی کریں",
  linkCopied: "لنک کاپی ہو گیا",
  about: "ہمارے بارے میں",
  contact: "رابطہ",
  menu: "مینو",
  close: "بند کریں",
  switchLanguage: "English",
  switchLanguageLabel: "Switch to English",
  rightsReserved: "جملہ حقوق محفوظ ہیں۔",
  notFoundTitle: "صفحہ نہیں ملا",
  notFoundText: "آپ جو صفحہ تلاش کر رہے ہیں وہ موجود نہیں یا منتقل ہو چکا ہے۔",
  backHome: "صفحہ اول پر جائیں",
  aboutTitle: "ہمارے بارے میں",
  aboutIntro:
    "شاہد غزالی ٹی وی ایک آزاد نیوز پلیٹ فارم ہے جو قارئین تک مصدقہ ملکی و بین الاقوامی خبریں اردو اور انگریزی دونوں زبانوں میں پہنچاتا ہے۔",
  aboutAccuracyTitle: "درستگی",
  aboutAccuracyText: "ہر خبر شائع ہونے سے پہلے مستند ذرائع سے تصدیق کی جاتی ہے۔",
  aboutIndependenceTitle: "آزادی",
  aboutIndependenceText: "ہماری خبروں پر کسی اشتہاری یا سیاسی دباؤ کا اثر نہیں ہوتا۔",
  aboutCorrectionsTitle: "تصحیح",
  aboutCorrectionsText: "غلطی کی نشاندہی پر ہم فوری اور واضح انداز میں تصحیح کرتے ہیں۔",
  contactTitle: "ہم سے رابطہ کریں",
  email: "ای میل",
  phone: "فون",
  address: "پتہ",

  // Admin
  adminTitle: "ایڈمن پینل",
  adminArticles: "خبریں",
  adminNewArticle: "نئی خبر",
  adminEditArticle: "خبر میں ترمیم",
  adminViewSite: "ویب سائٹ دیکھیں",
  adminLogout: "لاگ آؤٹ",
  adminLoginTitle: "ایڈمن لاگ اِن",
  adminLoginSubtitle: "جاری رکھنے کے لیے اپنا ای میل اور پاس ورڈ درج کریں۔",
  adminEmail: "ای میل",
  adminPassword: "پاس ورڈ",
  adminSignIn: "لاگ اِن کریں",
  adminSigningIn: "لاگ اِن ہو رہا ہے…",
  adminLoginError: "ای میل یا پاس ورڈ درست نہیں۔",
  adminTooManyAttempts: "بہت زیادہ ناکام کوششیں۔ تھوڑی دیر بعد دوبارہ کوشش کریں۔",
  adminLogoutEverywhere: "ہر جگہ سے لاگ آؤٹ",
  adminLogoutEverywhereConfirm: "تمام آلات (بشمول اس آلے) سے لاگ آؤٹ کریں؟",
  adminNetworkError: "نیٹ ورک کا مسئلہ۔ دوبارہ کوشش کریں۔",
  adminNotConfigured:
    "ایڈمن لاگ اِن ابھی سیٹ نہیں کیا گیا۔ ‎.env.local‎ میں ADMIN_EMAIL، ADMIN_PASSWORD اور ADMIN_SESSION_SECRET درج کر کے سرور دوبارہ چلائیں۔",
  adminSearchPlaceholder: "عنوان یا مصنف سے تلاش کریں…",
  adminColTitle: "عنوان",
  adminColCategory: "زمرہ",
  adminColDate: "تاریخ",
  adminColActions: "اقدامات",
  adminView: "دیکھیں",
  adminEdit: "ترمیم",
  adminDelete: "حذف کریں",
  adminEmpty: "کوئی خبر نہیں ملی۔",
  adminTotal: "کل خبریں",
  adminDeleteTitle: "کیا آپ یہ خبر حذف کرنا چاہتے ہیں؟",
  adminDeleteText: "یہ عمل واپس نہیں ہو سکتا۔",
  adminDeleting: "حذف ہو رہی ہے…",
  adminCancel: "منسوخ",
  adminSave: "محفوظ کریں",
  adminSaving: "محفوظ ہو رہی ہے…",
  adminCreated: "خبر شامل کر دی گئی۔",
  adminUpdated: "تبدیلیاں محفوظ ہو گئیں۔",
  adminDeleted: "خبر حذف کر دی گئی۔",
  adminSaveError: "خبر محفوظ نہیں ہو سکی۔",
  adminDeleteError: "خبر حذف نہیں ہو سکی۔",
  adminNotFound: "یہ خبر موجود نہیں۔",
  adminBack: "واپس فہرست پر",
  adminSectionBasics: "بنیادی معلومات",
  adminSectionUrdu: "اردو",
  adminSectionEnglish: "English (اختیاری)",
  adminFieldCategory: "زمرہ",
  adminFieldImage: "تصویر کا لنک (URL)",
  adminFieldAuthorUrdu: "مصنف کا نام (اردو)",
  adminFieldAuthorEnglish: "مصنف کا نام (انگریزی)",
  adminFieldTitle: "عنوان",
  adminFieldSummary: "خلاصہ",
  adminFieldBody: "مکمل خبر",
  adminBodyHint: "ہر پیراگراف کے بعد ایک خالی لائن چھوڑیں۔ ذیلی سرخی کے لیے لائن کے شروع میں ## لکھیں اور اقتباس کے لیے > لکھیں۔",

  // Drafts and scheduled publishing
  adminSectionPublishing: "اشاعت",
  adminPublishNow: "ابھی شائع کریں",
  adminPublishKeep: "شائع شدہ (ویب سائٹ پر موجود)",
  adminPublishSchedule: "بعد میں شائع کریں",
  adminPublishDraft: "مسودہ (ویب سائٹ پر نظر نہیں آئے گا)",
  adminPublishAt: "اشاعت کا وقت (پاکستانی وقت)",
  adminPublishAtHint: "اس وقت پر خبر خود بخود ویب سائٹ پر آ جائے گی۔",
  adminSaveDraft: "مسودہ محفوظ کریں",
  adminSchedule: "شیڈول کریں",
  adminPublish: "شائع کریں",
  adminStatusAll: "تمام حالتیں",
  adminStatusPublished: "شائع شدہ",
  adminStatusScheduled: "شیڈول شدہ",
  adminStatusDraft: "مسودہ",
  adminPreview: "پیش نظارہ",
  previewDraft: "پیش نظارہ: یہ خبر ابھی مسودہ ہے اور ویب سائٹ پر نظر نہیں آتی۔",
  previewScheduled: "پیش نظارہ: یہ خبر اس وقت شائع ہو گی:",
  previewAdminOnly: "یہ صفحہ صرف لاگ اِن ایڈمن دیکھ سکتے ہیں۔",

  // Mobile menu
  openMenu: "مینو کھولیں",
  closeMenu: "مینو بند کریں",

  // Videos
  videos: "ویڈیوز",
  noVideos: "ابھی کوئی ویڈیو شائع نہیں ہوئی۔",
  playVideo: "ویڈیو چلائیں",
  watchOnYouTube: "یوٹیوب پر دیکھیں",
  moreVideos: "مزید ویڈیوز",
  adminVideos: "ویڈیوز",
  adminNewVideo: "نئی ویڈیو",
  adminEditVideo: "ویڈیو میں ترمیم",
  adminVideoTotal: "کل ویڈیوز",
  adminVideoEmpty: "کوئی ویڈیو نہیں ملی۔",
  adminVideoSearchPlaceholder: "عنوان سے تلاش کریں…",
  adminVideoDeleteTitle: "کیا آپ یہ ویڈیو حذف کرنا چاہتے ہیں؟",
  adminVideoCreated: "ویڈیو شامل کر دی گئی۔",
  adminVideoDeleted: "ویڈیو حذف کر دی گئی۔",
  adminVideoSaveError: "ویڈیو محفوظ نہیں ہو سکی۔",
  adminVideoDeleteError: "ویڈیو حذف نہیں ہو سکی۔",
  adminVideoNotFound: "یہ ویڈیو موجود نہیں۔",
  adminVideoBack: "واپس ویڈیوز کی فہرست پر",
  adminSectionVideo: "ویڈیو",
  adminFieldVideoUrl: "یوٹیوب ویڈیو کا لنک",
  adminVideoUrlHint: "یوٹیوب پر ویڈیو یا لائیو اسٹریم کھولیں اور اس کا لنک یہاں چسپاں کریں۔",
  adminVideoUrlInvalid: "یہ یوٹیوب ویڈیو کا درست لنک نہیں لگتا۔",
  adminFieldDescription: "تفصیل",
} as const;

export type Dictionary = { [K in keyof typeof ur]: string };

const en: Dictionary = {
  siteName: "Shahid Ghazali TV",
  tagline: "Trusted news, simply told",
  home: "Home",
  latest: "Latest",
  noNews: "No news has been published yet.",
  otherSources: "From other sources",
  otherSourcesNote:
    "These stories are collected automatically from other news websites. Only the headline and a short summary are shown here; read the full story on the original site.",
  allSources: "All sources",
  readAt: "Read at",
  noOtherNews: "No stories from other sources are available right now.",
  more: "More",
  viewAll: "View all",
  categories: "Categories",
  search: "Search",
  searchPlaceholder: "Search news…",
  searchTitle: "Search news",
  allCategories: "All categories",
  results: "results",
  noResults: "No articles found.",
  noResultsHint: "Try different words or another category.",
  searchError: "Search is unavailable right now. Please try again shortly.",
  loading: "Loading…",
  noArticles: "No articles in this category yet.",
  storiesCount: "articles",
  by: "By",
  related: "Related news",
  share: "Share",
  copyLink: "Copy link",
  linkCopied: "Link copied",
  about: "About",
  contact: "Contact",
  menu: "Menu",
  close: "Close",
  switchLanguage: "اردو",
  switchLanguageLabel: "اردو میں دیکھیں",
  rightsReserved: "All rights reserved.",
  notFoundTitle: "Page not found",
  notFoundText: "The page you are looking for does not exist or has moved.",
  backHome: "Go to home page",
  aboutTitle: "About us",
  aboutIntro:
    "Shahid Ghazali TV is an independent news platform bringing readers verified national and international news in both Urdu and English.",
  aboutAccuracyTitle: "Accuracy",
  aboutAccuracyText: "Every story is verified with reliable sources before it goes live.",
  aboutIndependenceTitle: "Independence",
  aboutIndependenceText: "Our reporting is free from advertiser or political influence.",
  aboutCorrectionsTitle: "Corrections",
  aboutCorrectionsText: "When we get something wrong, we correct it promptly and openly.",
  contactTitle: "Contact us",
  email: "Email",
  phone: "Phone",
  address: "Address",

  adminTitle: "Admin Panel",
  adminArticles: "Articles",
  adminNewArticle: "New article",
  adminEditArticle: "Edit article",
  adminViewSite: "View site",
  adminLogout: "Log out",
  adminLoginTitle: "Admin login",
  adminLoginSubtitle: "Enter your email and password to continue.",
  adminEmail: "Email",
  adminPassword: "Password",
  adminSignIn: "Log in",
  adminSigningIn: "Logging in…",
  adminLoginError: "Incorrect email or password.",
  adminTooManyAttempts: "Too many failed attempts. Please try again later.",
  adminLogoutEverywhere: "Log out everywhere",
  adminLogoutEverywhereConfirm: "Log out on all devices, including this one?",
  adminNetworkError: "Network problem. Please try again.",
  adminNotConfigured:
    "Admin login is not set up yet. Add ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_SESSION_SECRET to .env.local, then restart the server.",
  adminSearchPlaceholder: "Search by title or author…",
  adminColTitle: "Title",
  adminColCategory: "Category",
  adminColDate: "Date",
  adminColActions: "Actions",
  adminView: "View",
  adminEdit: "Edit",
  adminDelete: "Delete",
  adminEmpty: "No articles found.",
  adminTotal: "Total articles",
  adminDeleteTitle: "Delete this article?",
  adminDeleteText: "This cannot be undone.",
  adminDeleting: "Deleting…",
  adminCancel: "Cancel",
  adminSave: "Save",
  adminSaving: "Saving…",
  adminCreated: "Article added.",
  adminUpdated: "Changes saved.",
  adminDeleted: "Article deleted.",
  adminSaveError: "The article could not be saved.",
  adminDeleteError: "The article could not be deleted.",
  adminNotFound: "This article does not exist.",
  adminBack: "Back to list",
  adminSectionBasics: "Basics",
  adminSectionUrdu: "اردو (Urdu)",
  adminSectionEnglish: "English (optional)",
  adminFieldCategory: "Category",
  adminFieldImage: "Image link (URL)",
  adminFieldAuthorUrdu: "Author name (Urdu)",
  adminFieldAuthorEnglish: "Author name (English)",
  adminFieldTitle: "Title",
  adminFieldSummary: "Summary",
  adminFieldBody: "Full article",
  adminBodyHint: "Leave a blank line between paragraphs. Start a line with ## for a subheading or > for a quote.",

  // Drafts and scheduled publishing
  adminSectionPublishing: "Publishing",
  adminPublishNow: "Publish now",
  adminPublishKeep: "Published (live on the site)",
  adminPublishSchedule: "Schedule for later",
  adminPublishDraft: "Draft (not shown on the site)",
  adminPublishAt: "Publish on (Pakistan time)",
  adminPublishAtHint: "The article appears on the site by itself at this time.",
  adminSaveDraft: "Save draft",
  adminSchedule: "Schedule",
  adminPublish: "Publish",
  adminStatusAll: "All statuses",
  adminStatusPublished: "Published",
  adminStatusScheduled: "Scheduled",
  adminStatusDraft: "Draft",
  adminPreview: "Preview",
  previewDraft: "Preview: this article is a draft and is not shown on the site.",
  previewScheduled: "Preview: this article will be published on",
  previewAdminOnly: "Only signed-in admins can see this page.",

  // Mobile menu
  openMenu: "Open menu",
  closeMenu: "Close menu",

  // Videos
  videos: "Videos",
  noVideos: "No videos have been published yet.",
  playVideo: "Play video",
  watchOnYouTube: "Watch on YouTube",
  moreVideos: "More videos",
  adminVideos: "Videos",
  adminNewVideo: "New video",
  adminEditVideo: "Edit video",
  adminVideoTotal: "Total videos",
  adminVideoEmpty: "No videos found.",
  adminVideoSearchPlaceholder: "Search by title…",
  adminVideoDeleteTitle: "Delete this video?",
  adminVideoCreated: "Video added.",
  adminVideoDeleted: "Video deleted.",
  adminVideoSaveError: "The video could not be saved.",
  adminVideoDeleteError: "The video could not be deleted.",
  adminVideoNotFound: "This video does not exist.",
  adminVideoBack: "Back to videos",
  adminSectionVideo: "Video",
  adminFieldVideoUrl: "YouTube video link",
  adminVideoUrlHint: "Open the video or live stream on YouTube and paste its link here.",
  adminVideoUrlInvalid: "This doesn't look like a YouTube video link.",
  adminFieldDescription: "Description",
};

export const dictionaries: Record<Language, Dictionary> = { ur, en };

export function getDictionary(lang: Language): Dictionary {
  return dictionaries[lang];
}
