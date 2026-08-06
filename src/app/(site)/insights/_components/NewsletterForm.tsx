"use client";

import { useState } from "react";

import { EMAIL_RE } from "@/lib/forms-shared";
import styles from "./NewsletterSection.module.css";

export type NewsletterFormCopy = {
  placeholder: string;
  submitLabel: string;
  submittingLabel: string;
  note: string;
  emailAriaLabel: string;
  successMessage: string;
  errorMessage: string;
  invalidEmailMessage: string;
};

type Status = "idle" | "submitting" | "success" | "error";

export function NewsletterForm({ copy }: { copy: NewsletterFormCopy }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setStatus("error");
      setMessage(copy.invalidEmailMessage);
      return;
    }
    setStatus("submitting");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (res.ok || res.status === 202) {
        setStatus("success");
        setMessage(copy.successMessage);
        setEmail("");
      } else {
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        setStatus("error");
        setMessage(data.error || copy.errorMessage);
      }
    } catch {
      setStatus("error");
      setMessage(copy.errorMessage);
    }
  }

  if (status === "success") {
    return (
      <div className={styles.formContainer}>
        <p className={styles.note} role="status">
          {message}
        </p>
      </div>
    );
  }

  return (
    <div className={styles.formContainer}>
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <input
          type="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={copy.placeholder}
          aria-label={copy.emailAriaLabel}
          required
          className={styles.input}
          disabled={status === "submitting"}
        />
        <button
          type="submit"
          className={styles.submit}
          disabled={status === "submitting"}
        >
          {status === "submitting" ? copy.submittingLabel : copy.submitLabel}
        </button>
      </form>
      {status === "error" && message ? (
        <p className={styles.note} role="alert">
          {message}
        </p>
      ) : (
        <p className={styles.note}>{copy.note}</p>
      )}
    </div>
  );
}
