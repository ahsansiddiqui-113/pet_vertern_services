"use client";

import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { LANG_COOKIE, type Lang } from "@/lib/i18n";

export function LanguageToggle({ lang, label }: { lang: Lang; label: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        const next: Lang = lang === "en" ? "ur" : "en";
        document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
        router.refresh();
      }}
      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-sm font-semibold hover:bg-muted"
      aria-label={lang === "en" ? "Switch to Urdu" : "Switch to English"}
    >
      <Languages className="size-4" /> {label}
    </button>
  );
}
