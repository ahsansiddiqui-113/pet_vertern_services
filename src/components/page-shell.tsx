import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site-chrome";
import { getCities } from "@/lib/areas";
import { getDict } from "@/lib/lang";

/** Header + footer wrapper for secondary pages (privacy, terms, status, city pages). */
export async function PageShell({ children }: { children: React.ReactNode }) {
  const { lang, t } = await getDict();
  const cities = (await getCities()).map(({ city, slug }) => ({ city, slug }));
  return (
    <>
      <SiteHeader lang={lang} t={t} />
      <main className="min-h-[60dvh] px-4 py-10 sm:px-8 lg:px-12">{children}</main>
      <SiteFooter t={t} cities={cities} />
      <WhatsAppFab />
    </>
  );
}

export function Prose({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_li]:mt-1.5 [&_p]:mt-3 [&_p]:text-muted-foreground [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:ps-6 [&_ul]:text-muted-foreground">
      <h1 className="text-3xl font-extrabold">{title}</h1>
      {updated && <p className="!mt-1 text-sm">Last updated: {updated}</p>}
      {children}
    </article>
  );
}
