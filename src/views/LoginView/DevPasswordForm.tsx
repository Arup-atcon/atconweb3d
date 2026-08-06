"use client";

import React, { useState } from "react";

/**
 * LOCAL-DEVELOPMENT ONLY email/password form for the CMS login screen.
 *
 * Rendered only when ALLOW_PASSWORD_LOGIN is true (non-production AND
 * ALLOW_DEV_PASSWORD_LOGIN=true). Production /admin is Microsoft Entra ID only.
 */
export default function DevPasswordForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        window.location.href = "/admin";
        return;
      }
      const body = await res.json().catch(() => null);
      setError(body?.errors?.[0]?.message || "Invalid email or password.");
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="atcon-login__dev" onSubmit={onSubmit}>
      <div className="atcon-login__devnote">
        Local development sign-in — not available in production.
      </div>
      <label className="atcon-login__label" htmlFor="dev-email">
        Email
      </label>
      <input
        id="dev-email"
        className="atcon-login__input"
        type="email"
        autoComplete="username"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <label className="atcon-login__label" htmlFor="dev-password">
        Password
      </label>
      <input
        id="dev-password"
        className="atcon-login__input"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      {error ? <div className="atcon-login__error">{error}</div> : null}
      <button className="atcon-login__devbtn" type="submit" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
