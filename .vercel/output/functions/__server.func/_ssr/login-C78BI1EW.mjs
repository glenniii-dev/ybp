import { o as __toESM } from "../_runtime.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/react+tanstack__react-query.mjs";
import { b as Navigate, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as GUEST_PASSWORD, r as GUEST_USERNAME, s as resolveLogin } from "./seed-CUsEOcWR.mjs";
import { g as isSelfHosted, h as writeLocalSession, r as signIn, t as authClient } from "./client-DCVXDzuy.mjs";
import { t as GROK_PROVIDERS } from "./server-gElLzXlW.mjs";
import { n as Input, o as useCurrentUserState, r as Label, t as Button } from "./label-BTNnTd5E.mjs";
import { u as Droplets } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-C78BI1EW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Login() {
	const navigate = useNavigate();
	const { user, isPending } = useCurrentUserState();
	const [username, setUsername] = (0, import_react.useState)(GUEST_USERNAME);
	const [password, setPassword] = (0, import_react.useState)(GUEST_PASSWORD);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	if (!isPending && user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: "/" });
	async function onSubmit(e) {
		e.preventDefault();
		setError(null);
		const creds = resolveLogin(username, password);
		if (!creds) {
			setError("Invalid username or password.");
			return;
		}
		if (isSelfHosted()) {
			writeLocalSession({
				email: creds.email,
				name: creds.name
			});
			await navigate({ to: "/" });
			return;
		}
		setBusy(true);
		try {
			if ((await authClient.signIn.email({
				email: creds.email,
				password: creds.password
			})).error) {
				const created = await authClient.signUp.email({
					email: creds.email,
					password: creds.password,
					name: creds.name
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
	const isGuestFilled = username.trim().toLowerCase() === "guest" && password === "guest";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "relative min-h-dvh overflow-hidden bg-primary-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-hidden": "true",
				className: "pointer-events-none absolute inset-x-0 top-0 h-64 bg-primary"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-hidden": "true",
				className: "pointer-events-none absolute -top-24 left-1/2 size-80 -translate-x-1/2 rounded-full bg-primary-dark/25"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-6 text-center text-primary-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto mb-3 grid size-14 place-items-center rounded-2xl bg-white/15 shadow-border",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Droplets, {
								className: "size-7",
								strokeWidth: 2.2
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-2xl font-bold tracking-tight",
							children: "YBP PondWatch"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-primary-foreground/85",
							children: "York Building Products · Environmental & Engineering"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl bg-card p-5 shadow-border sm:p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold text-foreground",
							children: "Sign in"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 mb-4 text-sm text-muted-foreground",
							children: [
								"Guest is filled in for view-only access. Operators use ",
								"YBP",
								" to add readings."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-4 flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: isGuestFilled ? "primary" : "outline",
								size: "sm",
								className: "flex-1",
								onClick: () => {
									setUsername(GUEST_USERNAME);
									setPassword(GUEST_PASSWORD);
									setError(null);
								},
								children: "Guest (view only)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: !isGuestFilled ? "primary" : "outline",
								size: "sm",
								className: "flex-1",
								onClick: () => {
									setUsername("YBP");
									setPassword("");
									setError(null);
								},
								children: "Operator"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit,
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "username",
									children: "Username"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "username",
									name: "username",
									autoComplete: "username",
									value: username,
									onChange: (e) => setUsername(e.target.value),
									placeholder: "Username",
									required: true
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "password",
									children: "Password"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "password",
									name: "password",
									type: "password",
									autoComplete: "current-password",
									value: password,
									onChange: (e) => setPassword(e.target.value),
									placeholder: "Password",
									required: true
								})] }),
								error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "rounded-lg bg-danger-soft px-3 py-2 text-sm font-medium text-danger",
									children: error
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									className: "mt-1 w-full",
									disabled: busy,
									children: busy ? "Signing in…" : isGuestFilled ? "View ponds" : "Sign in"
								})
							]
						}),
						!isSelfHosted() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "my-5 flex items-center gap-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-border" }),
								"or",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-border" })
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: GROK_PROVIDERS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								className: "w-full",
								onClick: () => signIn(p.providerId, { callbackURL: "/" }),
								children: ["Continue with ", p.label]
							}, p.providerId))
						})] }) : null
					]
				})]
			})
		]
	});
}
//#endregion
export { Login as component };
