"use client";

import { useEffect, useState } from "react";
import { Check, Link2, MessageCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function ArticleShare({ title }: { title: string }) {
  const { t } = useLanguage();
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => setUrl(window.location.href), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard not available; nothing else to do.
    }
  };

  const text = encodeURIComponent(`${title} ${url}`);

  return (
    <div className="no-print flex items-center gap-2" role="group" aria-label={t.share}>
      <a
        href={`https://wa.me/?text=${text}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-secondary px-3 py-1.5"
        aria-label="WhatsApp"
      >
        <MessageCircle className="h-4 w-4" />
        <span>WhatsApp</span>
      </a>
      <button type="button" onClick={copy} className="btn-secondary px-3 py-1.5">
        {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Link2 className="h-4 w-4" />}
        <span>{copied ? t.linkCopied : t.copyLink}</span>
      </button>
    </div>
  );
}
