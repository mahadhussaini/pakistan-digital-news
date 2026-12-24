import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import { hasContactDetails, siteConfig } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { languageAlternates, pageLanguage } from "@/lib/language";

interface ContactPageProps {
  params: { lang: string };
}

export function generateMetadata({ params }: ContactPageProps): Metadata {
  const lang = pageLanguage(params);
  return { title: getDictionary(lang).contactTitle, alternates: languageAlternates(lang, "/contact") };
}

/** Shows only the real contact details set in .env.local; hidden when none are set. */
export default function ContactPage({ params }: ContactPageProps) {
  if (!hasContactDetails()) notFound();

  const t = getDictionary(pageLanguage(params));
  const { email, phone, address } = siteConfig.contact;

  return (
    <div className="container-page max-w-4xl">
      <h1 className="text-3xl font-bold text-slate-900">{t.contactTitle}</h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {email && (
          <a href={`mailto:${email}`} className="card flex items-center gap-4 p-5 hover:border-emerald-600">
            <Mail className="h-6 w-6 shrink-0 text-emerald-700" />
            <span>
              <span className="block text-sm text-slate-500">{t.email}</span>
              <span dir="ltr" className="font-semibold text-slate-900">{email}</span>
            </span>
          </a>
        )}
        {phone && (
          <a href={`tel:${phone.replace(/\s/g, "")}`} className="card flex items-center gap-4 p-5 hover:border-emerald-600">
            <Phone className="h-6 w-6 shrink-0 text-emerald-700" />
            <span>
              <span className="block text-sm text-slate-500">{t.phone}</span>
              <span dir="ltr" className="font-semibold text-slate-900">{phone}</span>
            </span>
          </a>
        )}
        {address && (
          <div className="card flex items-center gap-4 p-5">
            <MapPin className="h-6 w-6 shrink-0 text-emerald-700" />
            <span>
              <span className="block text-sm text-slate-500">{t.address}</span>
              <span className="font-semibold text-slate-900">{address}</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
