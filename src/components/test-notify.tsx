"use client";

import { useState, useTransition } from "react";
import { BellRing } from "lucide-react";
import { sendTestNotification } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

export function TestNotify() {
  const [lines, setLines] = useState<string[] | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-bold"><BellRing className="size-4 text-primary" /> Booking alerts</p>
          <p className="text-sm text-muted-foreground">Send a test email / webhook to check your notification setup.</p>
        </div>
        <Button variant="outline" size="sm" disabled={pending} onClick={() => start(async () => setLines((await sendTestNotification()).lines))}>
          {pending ? "Sending…" : "Send test alert"}
        </Button>
      </div>
      {lines && (
        <ul role="status" className="mt-3 space-y-1 text-sm">
          {lines.map((l) => <li key={l}>{l}</li>)}
        </ul>
      )}
    </div>
  );
}
