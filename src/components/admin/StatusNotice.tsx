"use client";

import { CheckCircle2, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

/** The green "saved" / "deleted" message at the top of an admin list. */
export function StatusNotice({ message, onClose }: { message: string; onClose: () => void }) {
  const { t } = useLanguage();

  return (
    <div role="status" className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
      <span className="flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4" />
        {message}
      </span>
      <button type="button" onClick={onClose} aria-label={t.close} className="text-emerald-700 hover:text-emerald-900">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
