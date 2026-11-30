import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { StatusForm } from "@/components/status-form";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { title: "Track your booking", robots: { index: false }, alternates: { canonical: "/status" } };
export const dynamic = "force-dynamic";

export default async function StatusPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref = "" } = await searchParams;
  const lang = await getLang();
  return (
    <PageShell>
      <StatusForm lang={lang} initialRef={ref.toUpperCase().slice(0, 16)} />
    </PageShell>
  );
}
