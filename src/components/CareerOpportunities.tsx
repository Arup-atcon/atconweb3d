"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";

import type { CareerFormCopy } from "@/components/CareerApplyForm";
import { EMAIL_RE } from "@/lib/forms-shared";
import { lexicalToHtml, plainTextToHtml } from "@/lib/lexical-html";

import styles from "./CareerOpportunities.module.css";

export type CareerJob = {
  id: string | number;
  title: string;
  subtitle?: string | null;
  experience: string;
  department: string;
  location: string;
  applyUrl?: string | null;
  aboutRole?: string | null;
  whatYoullDo?: unknown;
  requirements?: unknown;
  qualifications?: unknown;
};

export type CareerOppsCopy = CareerFormCopy & {
  jobsEmpty?: string;
  applyKicker?: string;
  applyCloseLabel?: string;
  applySubmitLabel?: string;
  applySuccessBody?: string;
  applyNowLabel?: string;
  moreDetailsLabel?: string;
};

type Props = {
  heading: string;
  subtitle: string;
  jobs: CareerJob[];
  formCopy?: CareerOppsCopy;
};

const MAX_BYTES = 5 * 1024 * 1024;

const FORM_D = {
  nameLabel: "Name",
  namePlaceholder: "John Smith",
  emailLabel: "Email",
  emailPlaceholder: "john@company.com",
  cvLabel: "Resume",
  cvHint: "Max file size: 5MB (PDF, DOC, DOCX)",
  successTitle: "Thanks — you're on our radar.",
  submittingLabel: "Sending…",
  validationError: "Please enter your name and a valid email.",
  cvRequiredError: "Please attach your CV.",
  cvSizeError: "CV exceeds 5 MB.",
  networkError: "Network error. Please try again.",
  genericError: "Something went wrong. Please try again.",
  jobsEmpty: "New roles are posted here. Check back soon.",
  applyKicker: "Applying for",
  applyCloseLabel: "Close",
  applySubmitLabel: "Send application →",
  applySuccessBody:
    "We received your application for {role}. We'll reach out if it's a fit.",
  applyNowLabel: "Apply Now",
  moreDetailsLabel: "More details",
} as const;

function t(
  copy: CareerOppsCopy | undefined,
  key: keyof typeof FORM_D,
): string {
  const v = copy?.[key];
  return typeof v === "string" && v.trim() ? v : FORM_D[key];
}

export default function CareerOpportunities({
  heading,
  subtitle,
  jobs,
  formCopy,
}: Props) {
  const [detailJob, setDetailJob] = useState<CareerJob | null>(null);
  const [applyJob, setApplyJob] = useState<CareerJob | null>(null);
  const titleId = useId();

  const openApply = useCallback((job: CareerJob) => {
    if (job.applyUrl) {
      window.open(job.applyUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setDetailJob(null);
    setApplyJob(job);
  }, []);

  const count = jobs.length;
  const listClass =
    count >= 6 ? `${styles.jobList} ${styles.jobListDense}` : styles.jobList;

  return (
    <section className={styles.opps} id="opportunities">
      <h2 className={styles.oppsHeading} data-reveal>
        {heading}
      </h2>
      <p className={styles.oppsSub} data-reveal>
        {subtitle}
      </p>

      <div
        className={listClass}
        data-job-count={count}
        aria-label={`${count} open role${count === 1 ? "" : "s"}`}
      >
        {count === 0 ? (
          <p className={styles.jobsEmpty}>{t(formCopy, "jobsEmpty")}</p>
        ) : (
          jobs.map((job) => (
            <article
              key={job.id}
              className={styles.jobCard}
              data-job-id={job.id}
            >
              <div className={styles.jobInfo}>
                <h3 className={styles.jobTitle}>
                  <span className={styles.jobName}>{job.title}</span>
                  {job.subtitle ? (
                    <span className={styles.jobSub}> {job.subtitle}</span>
                  ) : null}
                </h3>
                <dl className={styles.jobMeta}>
                  {job.experience ? (
                    <div className={styles.jobMetaRow}>
                      <dt>Experience</dt>
                      <span className={styles.jobDash} aria-hidden>
                        —
                      </span>
                      <dd>{job.experience}</dd>
                    </div>
                  ) : null}
                  {job.department ? (
                    <div className={styles.jobMetaRow}>
                      <dt>Department</dt>
                      <span className={styles.jobDash} aria-hidden>
                        —
                      </span>
                      <dd>{job.department}</dd>
                    </div>
                  ) : null}
                  {job.location ? (
                    <div className={styles.jobMetaRow}>
                      <dt>Location</dt>
                      <span className={styles.jobDash} aria-hidden>
                        —
                      </span>
                      <dd>{job.location}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
              <div className={styles.jobActions}>
                <button
                  type="button"
                  className={styles.jobApply}
                  onClick={() => openApply(job)}
                >
                  {t(formCopy, "applyNowLabel")}
                </button>
                <button
                  type="button"
                  className={styles.jobMore}
                  onClick={() => setDetailJob(job)}
                >
                  {t(formCopy, "moreDetailsLabel")}
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {detailJob ? (
        <DetailsModal
          job={detailJob}
          titleId={titleId}
          formCopy={formCopy}
          onClose={() => setDetailJob(null)}
          onApply={() => openApply(detailJob)}
        />
      ) : null}

      {applyJob ? (
        <ApplyModal
          job={applyJob}
          formCopy={formCopy}
          onClose={() => setApplyJob(null)}
        />
      ) : null}
    </section>
  );
}

function DetailsModal({
  job,
  titleId,
  formCopy,
  onClose,
  onApply,
}: {
  job: CareerJob;
  titleId: string;
  formCopy?: CareerOppsCopy;
  onClose: () => void;
  onApply: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const about = plainTextToHtml(job.aboutRole);
  const what = lexicalToHtml(job.whatYoullDo);
  const req = lexicalToHtml(job.requirements);
  const qual = lexicalToHtml(job.qualifications);
  const hasCols = Boolean(req || qual);
  const empty =
    !about && !what && !hasCols
      ? '<p class="empty">No additional details have been added for this role yet.</p>'
      : "";

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.modal} ref={panelRef} role="document">
        <div className={styles.modalHeader}>
          <div className={styles.modalHeadLeft}>
            <div className={styles.modalTitleRow}>
              <h2 id={titleId} className={styles.modalTitle}>
                {job.title}
              </h2>
              {job.experience ? (
                <span className={styles.modalExp}>({job.experience})</span>
              ) : null}
            </div>
            <div className={styles.modalMeta}>
              {job.department ? (
                <div className={styles.modalMetaRow}>
                  <span className={styles.modalMetaLabel}>Department</span>
                  <span aria-hidden>—</span>
                  <span>{job.department}</span>
                </div>
              ) : null}
              {job.location ? (
                <div className={styles.modalMetaRow}>
                  <span className={styles.modalMetaLabel}>Location</span>
                  <span aria-hidden>—</span>
                  <span>{job.location}</span>
                </div>
              ) : null}
            </div>
          </div>
          <div className={styles.modalActions}>
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={onApply}
            >
              {t(formCopy, "applyNowLabel")}
            </button>
            <button
              type="button"
              className={styles.btnGhost}
              onClick={onClose}
              ref={closeRef}
            >
              {t(formCopy, "applyCloseLabel")}
            </button>
          </div>
        </div>
        <div className={styles.modalBody}>
          {about ? (
            <section className={styles.section}>
              <h3>About the Role</h3>
              <div
                className={styles.prose}
                dangerouslySetInnerHTML={{ __html: about }}
              />
            </section>
          ) : null}
          {what ? (
            <section className={styles.section}>
              <h3>What You&rsquo;ll Do</h3>
              <div
                className={styles.prose}
                dangerouslySetInnerHTML={{ __html: what }}
              />
            </section>
          ) : null}
          {hasCols ? (
            <section className={styles.section}>
              <div className={styles.cols}>
                <div>
                  <h3>Requirements</h3>
                  <div
                    className={styles.prose}
                    dangerouslySetInnerHTML={{
                      __html: req || '<p class="empty">—</p>',
                    }}
                  />
                </div>
                <div>
                  <h3>Qualifications (Nice to Have)</h3>
                  <div
                    className={styles.prose}
                    dangerouslySetInnerHTML={{
                      __html: qual || '<p class="empty">—</p>',
                    }}
                  />
                </div>
              </div>
            </section>
          ) : null}
          {empty ? (
            <div
              className={styles.prose}
              dangerouslySetInnerHTML={{ __html: empty }}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ApplyModal({
  job,
  formCopy,
  onClose,
}: {
  job: CareerJob;
  formCopy?: CareerOppsCopy;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [error, setError] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !EMAIL_RE.test(email)) {
      setError(t(formCopy, "validationError"));
      setStatus("error");
      return;
    }
    if (!file) {
      setError(t(formCopy, "cvRequiredError"));
      setStatus("error");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(t(formCopy, "cvSizeError"));
      setStatus("error");
      return;
    }
    setStatus("submitting");
    setError("");
    const fd = new FormData();
    fd.append("fullName", name);
    fd.append("email", email);
    fd.append("cv", file);
    fd.append("consentStored", "true");
    fd.append("role", job.title);
    fd.append("roleId", String(job.id));
    try {
      const res = await fetch("/api/forms/career", {
        method: "POST",
        body: fd,
      });
      if (res.ok || res.status === 202) {
        setStatus("success");
      } else {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || t(formCopy, "genericError"));
        setStatus("error");
      }
    } catch {
      setError(t(formCopy, "networkError"));
      setStatus("error");
    }
  }

  const successBody = t(formCopy, "applySuccessBody").replace(
    /\{role\}/g,
    job.title,
  );

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={`Apply for ${job.title}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.applyModal} role="document">
        <div className={styles.applyTop}>
          <div>
            <p className={styles.applyKicker}>{t(formCopy, "applyKicker")}</p>
            <h2 className={styles.applyRole}>{job.title}</h2>
          </div>
          <button
            type="button"
            className={styles.btnGhost}
            onClick={onClose}
            ref={closeRef}
            aria-label={t(formCopy, "applyCloseLabel")}
          >
            {t(formCopy, "applyCloseLabel")}
          </button>
        </div>

        {status === "success" ? (
          <div className={styles.applySuccess}>
            <div className={styles.successMark} aria-hidden>
              ✓
            </div>
            <h3>{t(formCopy, "successTitle")}</h3>
            <p>{successBody}</p>
          </div>
        ) : (
          <form className={styles.applyForm} onSubmit={onSubmit} noValidate>
            <label className={styles.field}>
              <span>{t(formCopy, "nameLabel")}</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                placeholder={t(formCopy, "namePlaceholder")}
                required
              />
            </label>
            <label className={styles.field}>
              <span>{t(formCopy, "emailLabel")}</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder={t(formCopy, "emailPlaceholder")}
                required
              />
            </label>
            <label className={styles.field}>
              <span>{t(formCopy, "cvLabel")}</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                required
              />
              <em>{t(formCopy, "cvHint")}</em>
            </label>
            {status === "error" ? (
              <p className={styles.error} role="alert">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              className={styles.btnPrimary}
              disabled={status === "submitting"}
            >
              {status === "submitting"
                ? t(formCopy, "submittingLabel")
                : t(formCopy, "applySubmitLabel")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
