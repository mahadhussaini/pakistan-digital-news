import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminConfig, getAdminSession } from "@/lib/auth";
import { getDictionary } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";

export function generateMetadata(): Metadata {
  return {
    title: getDictionary(getLanguage()).adminTitle,
    robots: { index: false, follow: false },
  };
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await getAdminSession())) {
    return <LoginForm configured={getAdminConfig() !== null} />;
  }

  return (
    <div className="flex flex-1 flex-col bg-slate-50">
      <AdminHeader />
      <main className="container-page flex-1 py-8">{children}</main>
    </div>
  );
}
