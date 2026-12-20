import type { Language } from "@/types/news";

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

const URDU_MONTHS = [
  "جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون",
  "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر",
];

/** Date and time in Pakistan time, e.g. "20 دسمبر، 5:35 PM" or "Dec 20, 5:35 PM". */
export function formatDateTime(dateString: string, lang: Language = "ur"): string {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Karachi",
  }).format(date);
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "numeric",
    timeZone: "Asia/Karachi",
  }).formatToParts(date);
  const day = parts.find((p) => p.type === "day")?.value;
  const month = Number(parts.find((p) => p.type === "month")?.value) - 1;
  if (lang === "ur") return `${day} ${URDU_MONTHS[month]}، ${time}`;
  const monthName = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "Asia/Karachi" }).format(date);
  return `${monthName} ${day}, ${time}`;
}

/** e.g. "19 اکتوبر 2026" or "October 19, 2026". */
export function formatDate(dateString: string, lang: Language = "ur"): string {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  if (lang === "ur") {
    return `${date.getUTCDate()} ${URDU_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
