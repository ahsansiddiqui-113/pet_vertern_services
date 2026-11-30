"use client";

import { useActionState } from "react";
import { Lock } from "lucide-react";
import { login } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

export default function AdminLogin() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <form action={action} className="w-full max-w-sm space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Lock className="size-5 text-primary" /> PawCare admin
        </h1>
        <Input type="password" name="password" placeholder="Admin password" autoFocus required aria-label="Admin password" />
        {state?.error && (
          <p role="alert" className="text-sm font-medium text-danger">
            {state.error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Checking…" : "Sign in"}
        </Button>
      </form>
    </main>
  );
}
