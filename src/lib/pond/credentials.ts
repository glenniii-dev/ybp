/** Operator login — can add and edit readings. Better Auth needs an email + 8-char password. */
export const OPERATOR_USERNAME = "YBP";
export const OPERATOR_PASSWORD = "YBP1!";
export const OPERATOR_EMAIL = "ybp@pondwatch.local";
export const OPERATOR_AUTH_PASSWORD = "YBP1!PondWatch";
export const OPERATOR_DISPLAY_NAME = "YBP Operator";

/** Guest login — view only. Pre-filled on the sign-in screen. */
export const GUEST_USERNAME = "guest";
export const GUEST_PASSWORD = "guest";
export const GUEST_EMAIL = "guest@pondwatch.local";
export const GUEST_AUTH_PASSWORD = "guestView1";
export const GUEST_DISPLAY_NAME = "Guest";

/** Shared pond dataset so guest and operator see the same readings. */
export const DATASET_OWNER = "ybp-pondwatch";

export function isOperatorEmail(email: string | null | undefined): boolean {
  return (email ?? "").toLowerCase() === OPERATOR_EMAIL.toLowerCase();
}

export function resolveLogin(username: string, password: string) {
  const name = username.trim();
  if (name.toUpperCase() === OPERATOR_USERNAME && password === OPERATOR_PASSWORD) {
    return {
      email: OPERATOR_EMAIL,
      password: OPERATOR_AUTH_PASSWORD,
      name: OPERATOR_DISPLAY_NAME,
    };
  }
  if (name.toLowerCase() === GUEST_USERNAME && password === GUEST_PASSWORD) {
    return {
      email: GUEST_EMAIL,
      password: GUEST_AUTH_PASSWORD,
      name: GUEST_DISPLAY_NAME,
    };
  }
  return null;
}
