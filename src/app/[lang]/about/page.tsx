import type { Metadata } from "next";
import { CheckCircle2, Scale, ShieldCheck } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import { languageAlternates, pageLanguage } from "@/lib/language";

interface AboutPageProps {
  params: { lang: string };
}

export function generateMetadata({ params }: AboutPageProps): Metadata {
  const lang = pageLanguage(params);
  return { title: getDictionary(lang).aboutTitle, alternates: languageAlternates(lang, "/about") };
}

export default function AboutPage({ params }: AboutPageProps) {
  const t = getDictionary(pageLanguage(params));

  const values = [
    { icon: ShieldCheck, title: t.aboutAccuracyTitle, text: t.aboutAccuracyText },
    { icon: Scale, title: t.aboutIndependenceTitle, text: t.aboutIndependenceText },
    { icon: CheckCircle2, title: t.aboutCorrectionsTitle, text: t.aboutCorrectionsText },
  ];

  return (
    <div className="container-page max-w-4xl">
      <h1 className="text-3xl font-bold text-slate-900">{t.aboutTitle}</h1>
      <p className="mt-4 text-lg text-slate-600">{t.aboutIntro}</p>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {values.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card p-6">
            <Icon className="h-6 w-6 text-emerald-700" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
