/** True on a domain you host yourself (Vercel, etc.), not the Grok preview or local dev. */
export function isSelfHosted(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return false;
  if (host.endsWith(".grok-sandbox.com")) return false;
  if (host.endsWith(".grok.app") || host.endsWith(".grok.me")) return false;
  return true;
}
