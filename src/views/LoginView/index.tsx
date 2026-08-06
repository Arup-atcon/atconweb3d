import React from "react";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ALLOW_PASSWORD_LOGIN } from "@/collections/Users";
import DevPasswordForm from "./DevPasswordForm";

/**
 * ATCON CMS — premium custom login view.
 *
 * Registered via `admin.components.views.login`, this fully REPLACES Payload's
 * built-in login screen (getRouteData keeps the `login` viewType but swaps the
 * component). Because the users collection disables the local strategy, there's
 * no email/password form — the single "Sign in with Microsoft" action kicks off
 * the Entra ID OAuth flow at /api/auth/entra/login.
 *
 * Split-screen layout: brand hero on the left, sign-in card on the right.
 */

type LoginViewProps = {
  initPageResult?: { req?: { user?: unknown } };
  searchParams?: { error?: string; redirect?: string };
};

const ERROR_MESSAGES: Record<string, string> = {
  "not-authorized":
    "This Microsoft account isn’t authorized for the CMS. Ask an administrator to add you.",
  "not-configured": "Sign-in isn’t configured on this server yet.",
  "entra-error": "Microsoft sign-in was cancelled or didn’t complete.",
  "bad-state": "Your sign-in session expired. Please try again.",
  "token-exchange":
    "Couldn’t complete sign-in with Microsoft. Please try again.",
  "invalid-token": "Couldn’t verify your Microsoft account. Please try again.",
};

function MicrosoftLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 21 21" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#f25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
      <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
      <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function LoginView({
  initPageResult,
  searchParams,
}: LoginViewProps) {
  // Already authenticated → straight to the admin.
  if (initPageResult?.req?.user) {
    redirect(searchParams?.redirect || "/admin");
  }

  const errorCode = searchParams?.error;
  const errorMessage = errorCode
    ? (ERROR_MESSAGES[errorCode] ?? "Sign-in failed. Please try again.")
    : null;

  return (
    <div className="atcon-login">
      {/* ── Brand hero ── */}
      <aside className="atcon-login__hero">
        <div className="atcon-login__hero-mesh" aria-hidden />
        <div className="atcon-login__brand">
          <Logo />
        </div>
        <h1 className="atcon-login__headline">
          Where intelligence becomes{" "}
          <span className="atcon-login__accent">advantage.</span>
        </h1>
        <div className="atcon-login__hero-foot">
          <p className="atcon-login__tagline">
            AI systems, <strong>simplified.</strong>
          </p>
          <p className="atcon-login__copyright">
            © 2026 ATCON <span className="atcon-login__dot" /> All systems
            operational
          </p>
        </div>
      </aside>

      {/* ── Sign-in card ── */}
      <main className="atcon-login__panel">
        <div className="atcon-login__card">
          <h2 className="atcon-login__title">Sign in to ATCON CMS</h2>
          <p className="atcon-login__subtitle">
            Continue with your ATCON work account
          </p>

          {errorMessage ? (
            <p className="atcon-login__error" role="alert">
              {errorMessage}
            </p>
          ) : null}

          <a className="atcon-login__msbtn" href="/api/auth/entra/login">
            <MicrosoftLogo />
            <span>Sign in with Microsoft</span>
          </a>

          {ALLOW_PASSWORD_LOGIN ? <DevPasswordForm /> : null}

          <p className="atcon-login__note">
            Access is managed by your administrator.
          </p>
        </div>

        <p className="atcon-login__secured">
          <ShieldIcon />
          Secured by Microsoft Entra ID
        </p>
      </main>
    </div>
  );
}
