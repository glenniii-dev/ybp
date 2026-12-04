import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { PondApp } from "@/components/pond/pond-app";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [ready, setReady] = useState(false);
  const { user, isPending } = useCurrentUserState();
  useEffect(() => setReady(true), []);
  if (!ready || isPending) return <PondSkeleton />;
  if (!user) return <RedirectToSignIn />;
  return <PondApp />;
}

function PondSkeleton() {
  return (
    <div className="min-h-dvh bg-background">
      <header className="bg-primary px-4 py-3 text-primary-foreground shadow-header">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div>
            <div className="text-lg font-bold leading-tight">YBP PondWatch</div>
            <div className="mt-0.5 text-[0.7rem] text-primary-foreground/90">
              Environmental & Engineering
            </div>
          </div>
          <div className="size-10 rounded-lg bg-white/15" />
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-3 py-4">
        <div className="mb-2 text-[0.78rem] font-bold tracking-wide text-muted-foreground uppercase">
          Most Recent
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div className="h-32 rounded-xl bg-card shadow-border" />
          <div className="h-32 rounded-xl bg-card shadow-border" />
        </div>
        <div className="mt-5 mb-2 text-[0.78rem] font-bold tracking-wide text-muted-foreground uppercase">
          History
        </div>
        <div className="space-y-2">
          <div className="h-20 rounded-xl bg-card shadow-border" />
          <div className="h-20 rounded-xl bg-card shadow-border" />
          <div className="h-20 rounded-xl bg-card shadow-border" />
        </div>
      </main>
    </div>
  );
}
