"use client";

import { Loader2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface ConfirmDeleteDialogProps {
  /** The question, e.g. "Delete this article?" */
  heading: string;
  /** The title of the item being deleted. */
  itemTitle: string;
  error: string | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** The "are you sure?" box shown before anything is deleted. */
export function ConfirmDeleteDialog({ heading, itemTitle, error, deleting, onCancel, onConfirm }: ConfirmDeleteDialogProps) {
  const { t } = useLanguage();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={() => !deleting && onCancel()}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className="card w-full max-w-md p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="delete-title" className="text-lg font-bold text-slate-900">
          {heading}
        </h2>
        <p className="mt-2 font-medium text-slate-700">{itemTitle}</p>
        <p className="mt-1 text-sm text-slate-500">{t.adminDeleteText}</p>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} disabled={deleting} className="btn-secondary">
            {t.adminCancel}
          </button>
          <button type="button" onClick={onConfirm} disabled={deleting} className="btn-danger" autoFocus>
            {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
            {deleting ? t.adminDeleting : t.adminDelete}
          </button>
        </div>
      </div>
    </div>
  );
}
