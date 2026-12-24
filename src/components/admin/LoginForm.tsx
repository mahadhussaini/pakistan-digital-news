"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Languages, Loader2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

/** `configured` is false when the admin email, password or secret is missing from .env.local. */
export function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const { t, toggleLanguage } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        setError(
          res.status === 503
            ? t.adminNotConfigured
            : res.status === 429
              ? t.adminTooManyAttempts
              : res.status === 401
                ? t.adminLoginError
                : t.adminNetworkError
        );
        return;
      }
      router.push("/admin/articles");
      router.refresh();
    } catch {
      setError(t.adminNetworkError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-4 flex justify-end">
          <button type="button" onClick={toggleLanguage} className="btn-ghost px-3 py-1.5">
            <Languages className="h-4 w-4" />
            {t.switchLanguage}
          </button>
        </div>

        <form onSubmit={submit} className="card space-y-5 p-6 shadow-sm">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{t.adminLoginTitle}</h1>
            <p className="mt-1 text-sm text-slate-500">{t.adminLoginSubtitle}</p>
          </div>

          {!configured && (
            <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
              {t.adminNotConfigured}
            </p>
          )}

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div>
            <label htmlFor="email" className="label">{t.adminEmail}</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
            />
          </div>

          <div>
            <label htmlFor="password" className="label">{t.adminPassword}</label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
            />
          </div>

          <button type="submit" disabled={loading || !configured} className="btn-primary w-full">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? t.adminSigningIn : t.adminSignIn}
          </button>
        </form>
      </div>
    </div>
  );
}
