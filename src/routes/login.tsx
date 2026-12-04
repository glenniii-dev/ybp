import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { FormEvent, useState } from "react";
import { GROK_PROVIDERS, authClient, authEnabled, signIn } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  GUEST_PASSWORD,
  GUEST_USERNAME,
  OPERATOR_USERNAME,
  resolveLogin,
} from "@/lib/pond/credentials";
import { isSelfHosted } from "@/lib/pond/host";
import { writeLocalSession } from "@/lib/pond/local-data";
import { Droplets } from "lucide-react";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  const navigate = useNavigate();
  const { user, isPending } = useCurrentUserState();
  const [username, setUsername] = useState(GUEST_USERNAME);
  const [password, setPassword] = useState(GUEST_PASSWORD);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!isPending && user) {
    return <Navigate to="/" />;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const creds = resolveLogin(username, password);
    if (!creds) {
      setError("Invalid username or password.");
      return;
    }
    if (isSelfHosted()) {
      writeLocalSession({ email: creds.email, name: creds.name });
      await navigate({ to: "/" });
      return;
    }
    if (!authEnabled) {
      setError("Sign-in is disabled.");
      return;
    }
    setBusy(true);
    try {
      const signedIn = await authClient.signIn.email({
        email: creds.email,
        password: creds.password,
      });
      if (signedIn.error) {
        const created = await authClient.signUp.email({
          email: creds.email,
          password: creds.password,
          name: creds.name,
        });
        if (created.error) {
          setError(created.error.message || "Could not sign in.");
          setBusy(false);
          return;
        }
      }
      await authClient.getSession();
      await navigate({ to: "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
      setBusy(false);
    }
  }

  const isGuestFilled =
    username.trim().toLowerCase() === GUEST_USERNAME && password === GUEST_PASSWORD;

  return (
    <main className="relative min-h-dvh overflow-hidden bg-primary-soft">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-primary"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 size-80 -translate-x-1/2 rounded-full bg-primary-dark/25"
      />
      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
        <div className="mb-6 text-center text-primary-foreground">
          <div className="mx-auto mb-3 grid size-14 place-items-center rounded-2xl bg-white/15 shadow-border">
            <Droplets className="size-7" strokeWidth={2.2} />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight">YBP PondWatch</h1>
          <p className="mt-1 text-sm text-primary-foreground/85">
            York Building Products · Environmental & Engineering
          </p>
        </div>

        <div className="rounded-xl bg-card p-5 shadow-border sm:p-6">
          <h2 className="text-lg font-semibold text-foreground">Sign in</h2>
          <p className="mt-1 mb-4 text-sm text-muted-foreground">
            Guest is filled in for view-only access. Operators use {OPERATOR_USERNAME} to add
            readings.
          </p>
          <div className="mb-4 flex gap-2">
            <Button
              type="button"
              variant={isGuestFilled ? "primary" : "outline"}
              size="sm"
              className="flex-1"
              onClick={() => {
                setUsername(GUEST_USERNAME);
                setPassword(GUEST_PASSWORD);
                setError(null);
              }}
            >
              Guest (view only)
            </Button>
            <Button
              type="button"
              variant={!isGuestFilled ? "primary" : "outline"}
              size="sm"
              className="flex-1"
              onClick={() => {
                setUsername(OPERATOR_USERNAME);
                setPassword("");
                setError(null);
              }}
            >
              Operator
            </Button>
          </div>
          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
              />
            </div>
            {error ? (
              <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
                {error}
              </p>
            ) : null}
            <Button type="submit" className="mt-1 w-full" disabled={busy}>
              {busy ? "Signing in…" : isGuestFilled ? "View ponds" : "Sign in"}
            </Button>
          </form>

          {authEnabled && !isSelfHosted() ? (
            <>
              <div className="my-5 flex items-center gap-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <span className="h-px flex-1 bg-border" />
                or
                <span className="h-px flex-1 bg-border" />
              </div>
              <div className="space-y-2">
                {GROK_PROVIDERS.map((p) => (
                  <Button
                    key={p.providerId}
                    variant="outline"
                    className="w-full"
                    onClick={() => signIn(p.providerId, { callbackURL: "/" })}
                  >
                    Continue with {p.label}
                  </Button>
                ))}
              </div>
            </>
          ) : !authEnabled ? (
            <p className="mt-4 text-sm text-muted-foreground">Sign-in is disabled.</p>
          ) : null}
        </div>
      </div>
    </main>
  );
}
