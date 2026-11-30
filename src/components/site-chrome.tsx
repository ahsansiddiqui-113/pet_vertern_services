import Link from "next/link";
import { MessageCircle, PawPrint } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageToggle } from "@/components/language-toggle";
import { whatsappLink } from "@/lib/catalog";
import type { Dict, Lang } from "@/lib/i18n";
import { WHATSAPP } from "@/lib/site";

export function SiteHeader({ lang, t, home = false }: { lang: Lang; t: Dict; home?: boolean }) {
  const base = home ? "" : "/";
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="flex h-14 items-center justify-between gap-2 px-4 sm:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold text-primary">
          <PawPrint className="size-6" /> PawCare
        </Link>
        <nav className="flex items-center gap-1 sm:gap-3">
          <a href={`${base}#prices`} className="hidden px-2 text-sm font-medium hover:text-primary md:block">{t.nav.prices}</a>
          <a href={`${base}#about`} className="hidden px-2 text-sm font-medium hover:text-primary md:block">{t.nav.about}</a>
          <a href={`${base}#reviews`} className="hidden px-2 text-sm font-medium hover:text-primary lg:block">{t.nav.reviews}</a>
          <Link href="/status" className="hidden px-2 text-sm font-medium hover:text-primary lg:block">{t.nav.status}</Link>
          <LanguageToggle lang={lang} label={t.nav.lang} />
          <Button asChild size="sm">
            <a href={`${base}#book`}>{t.nav.book}</a>
          </Button>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ t, cities = [] }: { t: Dict; cities?: { city: string; slug: string }[] }) {
  return (
    <footer className="border-t border-border bg-card">
      <div className="grid gap-8 px-4 py-10 sm:px-8 md:grid-cols-4 lg:px-12">
        <div>
          <Link href="/" className="flex items-center gap-2 text-lg font-extrabold text-primary">
            <PawPrint className="size-6" /> PawCare
          </Link>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">{t.footer.tagline}</p>
        </div>
        <div>
          <p className="font-bold">{t.footer.quick}</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><a href="/#book" className="hover:text-primary">{t.book.title}</a></li>
            <li><a href="/#prices" className="hover:text-primary">{t.nav.prices}</a></li>
            <li><a href="/#about" className="hover:text-primary">{t.nav.about}</a></li>
            <li><Link href="/status" className="hover:text-primary">{t.footer.status}</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-bold">{t.footer.areas}</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {cities.length === 0 && <li>—</li>}
            {cities.map((c) => (
              <li key={c.slug}><Link href={`/grooming/${c.slug}`} className="hover:text-primary">{c.city}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-bold">{t.footer.contact}</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {WHATSAPP && (
              <li>
                <a href={whatsappLink(WHATSAPP, "Hi PawCare, I have a question.")} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-primary">
                  <MessageCircle className="size-4" /> {t.footer.wa}
                </a>
              </li>
            )}
            <li>{t.footer.pay}</li>
          </ul>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 border-t border-border px-4 py-4 text-xs text-muted-foreground">
        <span>© {new Date().getFullYear()} PawCare. {t.footer.rights}</span>
        <Link href="/privacy" className="hover:text-primary">{t.footer.privacy}</Link>
        <Link href="/terms" className="hover:text-primary">{t.footer.terms}</Link>
      </div>
    </footer>
  );
}

export function WhatsAppFab() {
  if (!WHATSAPP) return null;
  return (
    <a
      href={whatsappLink(WHATSAPP, "Hi PawCare, I have a question.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-24 right-4 z-30 grid size-14 place-items-center rounded-full bg-[#25D366] text-[#06260f] shadow-lg transition-transform hover:scale-110 lg:bottom-6"
    >
      <MessageCircle className="size-7" />
    </a>
  );
}
