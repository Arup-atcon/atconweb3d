"use client";

import { useState, type CSSProperties } from "react";

import {
  DEFAULT_BUDGETS,
  DEFAULT_CHALLENGES,
  DEFAULT_FALLBACK_REC,
  DEFAULT_TEAM_SIZES,
  DEFAULT_TIMELINES,
  type WizardChallengeOption,
  type WizardRecommendation,
} from "@/lib/solution-wizard-defaults";

/**
 * §8 "Discover your tailored solution" — CMS-driven options & copy, with
 * design defaults when the Home Page wizard group is empty.
 */

const ACCENT = "#3B82F6";
const CARD_BG = "rgb(17, 24, 39)";
const BORDER = "rgb(31, 41, 55)";
const TXT_PRIMARY = "rgb(249, 250, 251)";
const TXT_SECONDARY = "rgb(107, 114, 128)";
const INPUT_BG = "#0F172A";
const BTN_TEXT = "#0B1120";
const FONT = "var(--font-geist), sans-serif";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type WizardCopy = {
  step1Title: string;
  step2Title: string;
  step3Title: string;
  step4Title: string;
  step5Title: string;
  optionsSubtitle: string;
  step5Subtitle: string;
  challenges?: WizardChallengeOption[];
  timelines?: string[];
  teamSizes?: string[];
  budgets?: string[];
  backLabel?: string;
  submitLabel?: string;
  submittingLabel?: string;
  nameLabel?: string;
  namePlaceholder?: string;
  emailLabel?: string;
  emailPlaceholder?: string;
  companyLabel?: string;
  companyPlaceholder?: string;
  nameRequiredError?: string;
  emailRequiredError?: string;
  emailInvalidError?: string;
  companyRequiredError?: string;
  resultThanks?: string;
  resultServicesLabel?: string;
  resultTimelineLabel?: string;
  resultReachOut?: string;
  restartLabel?: string;
  resultEyebrow?: string;
};

type FormData = {
  challenge: string;
  timeline: string;
  teamSize: string;
  budget: string;
  name: string;
  email: string;
  company: string;
};

const EMPTY: FormData = {
  challenge: "",
  timeline: "",
  teamSize: "",
  budget: "",
  name: "",
  email: "",
  company: "",
};

function fillTemplate(tpl: string, vars: Record<string, string>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? "");
}

export function SolutionWizard({ copy }: { copy: WizardCopy }) {
  const challenges = copy.challenges?.length
    ? copy.challenges
    : DEFAULT_CHALLENGES;
  const timelines = copy.timelines?.length ? copy.timelines : DEFAULT_TIMELINES;
  const teamSizes = copy.teamSizes?.length
    ? copy.teamSizes
    : DEFAULT_TEAM_SIZES;
  const budgets = copy.budgets?.length ? copy.budgets : DEFAULT_BUDGETS;
  const totalSteps = 5;

  const byLabel = new Map(
    challenges.map((c) => [c.label, c.recommendation] as const),
  );

  const getRecommendation = (challenge: string): WizardRecommendation =>
    byLabel.get(challenge) ?? DEFAULT_FALLBACK_REC;

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [recommendation, setRecommendation] =
    useState<WizardRecommendation | null>(null);
  const [formData, setFormData] = useState<FormData>(EMPTY);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    company?: string;
  }>({});

  const animateStep = (cb: () => void) => {
    setAnimating(true);
    setTimeout(() => {
      cb();
      setAnimating(false);
    }, 220);
  };
  const goNext = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    animateStep(() => setStep((s) => s + 1));
  };
  const goBack = () => animateStep(() => setStep((s) => s - 1));

  const emailInvalid =
    copy.emailInvalidError ?? "Please enter a valid email address";
  const liveEmailError = (value: string) =>
    value.length !== 0 && !EMAIL_RE.test(value.trim())
      ? emailInvalid
      : undefined;

  const validateFields = () => {
    const errors: typeof fieldErrors = {};
    if (!formData.name.trim())
      errors.name = copy.nameRequiredError ?? "Name is required.";
    if (!formData.email.trim())
      errors.email = copy.emailRequiredError ?? "Email is required.";
    else if (!EMAIL_RE.test(formData.email.trim())) errors.email = emailInvalid;
    if (!formData.company.trim())
      errors.company = copy.companyRequiredError ?? "Company name is required.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateFields()) return;
    setSubmitting(true);
    const rec = getRecommendation(formData.challenge);
    setRecommendation(rec);
    const payload = {
      timestamp: new Date().toISOString(),
      name: formData.name,
      email: formData.email,
      company: formData.company,
      challenge: formData.challenge,
      timeline: formData.timeline,
      teamSize: formData.teamSize,
      budget: formData.budget,
      recommendation: rec.title,
    };
    try {
      await fetch("/api/forms/solution/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (e) {
      console.error("[atcon solution] submit failed:", e);
    }
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 1200);
  };

  const reset = () => {
    setStep(1);
    setSubmitted(false);
    setRecommendation(null);
    setFieldErrors({});
    setFormData(EMPTY);
  };

  const optionStyle = (selected: boolean): CSSProperties => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "14px 18px",
    borderRadius: 12,
    border: `1.5px solid ${selected ? ACCENT : BORDER}`,
    background: selected ? `${ACCENT}18` : "transparent",
    cursor: "pointer",
    transition: "all 0.18s ease",
    marginBottom: 10,
    fontFamily: FONT,
    fontSize: 15,
    color: selected ? TXT_PRIMARY : "#C9D1D9",
    fontWeight: selected ? 500 : 400,
  });
  const radioStyle = (selected: boolean): CSSProperties => ({
    width: 20,
    height: 20,
    borderRadius: "50%",
    border: `2px solid ${selected ? ACCENT : "#374151"}`,
    background: selected ? ACCENT : "transparent",
    flexShrink: 0,
    transition: "all 0.18s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  });
  const progressBar: CSSProperties = {
    display: "flex",
    gap: 6,
    marginBottom: 28,
  };
  const stepBar = (active: boolean): CSSProperties => ({
    height: 3,
    flex: 1,
    borderRadius: 99,
    background: active ? ACCENT : "#1F2937",
    transition: "background 0.3s ease",
  });
  const backBtn: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 6,
    background: "none",
    border: "none",
    color: TXT_SECONDARY,
    fontFamily: FONT,
    fontSize: 13,
    cursor: "pointer",
    padding: 0,
    marginBottom: 16,
  };
  const heading: CSSProperties = {
    fontFamily: FONT,
    fontSize: "clamp(20px, 5vw, 26px)",
    fontWeight: 700,
    color: TXT_PRIMARY,
    marginBottom: 6,
    lineHeight: 1.25,
  };
  const subtext: CSSProperties = {
    fontFamily: FONT,
    fontSize: 13,
    color: TXT_SECONDARY,
    marginBottom: 24,
  };
  const containerStyle: CSSProperties = {
    width: "100%",
    minHeight: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "transparent",
    boxSizing: "border-box",
    padding: "24px 16px",
  };
  const cardStyle: CSSProperties = {
    width: "100%",
    maxWidth: 560,
    background: CARD_BG,
    borderRadius: 20,
    padding: "clamp(24px, 6vw, 40px)",
    boxSizing: "border-box",
    opacity: animating ? 0 : 1,
    transform: animating ? "translateY(8px)" : "translateY(0)",
    transition: "opacity 0.22s ease, transform 0.22s ease",
    boxShadow: "0 24px 64px rgba(0,0,0,0.5)",
  };
  const inputStyle: CSSProperties = {
    width: "100%",
    padding: "14px 16px",
    background: INPUT_BG,
    border: `1.5px solid ${BORDER}`,
    borderRadius: 12,
    color: TXT_PRIMARY,
    fontFamily: FONT,
    fontSize: 15,
    outline: "none",
    boxSizing: "border-box",
    marginBottom: 14,
    transition: "border-color 0.18s ease",
  };
  const labelStyle: CSSProperties = {
    display: "block",
    fontFamily: FONT,
    fontSize: 13,
    color: TXT_SECONDARY,
    marginBottom: 6,
  };
  const isSubmitDisabled =
    submitting ||
    !!fieldErrors.email ||
    !formData.name.trim() ||
    !formData.email.trim() ||
    !formData.company.trim();
  const submitBtn: CSSProperties = {
    width: "100%",
    padding: 16,
    background: TXT_PRIMARY,
    border: "none",
    borderRadius: 99,
    fontFamily: FONT,
    fontSize: 16,
    fontWeight: 600,
    color: BTN_TEXT,
    cursor: isSubmitDisabled ? "not-allowed" : "pointer",
    opacity: isSubmitDisabled ? 0.4 : 1,
    marginTop: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    transition: "opacity 0.2s ease",
  };

  const renderOptions = (
    options: string[],
    field: keyof FormData,
    currentVal: string,
  ) =>
    options.map((opt) => (
      <div
        key={opt}
        style={optionStyle(currentVal === opt)}
        onClick={() => goNext(field, opt)}
      >
        <span>{opt}</span>
        <div style={radioStyle(currentVal === opt)}>
          {currentVal === opt && (
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#fff",
              }}
            />
          )}
        </div>
      </div>
    ));

  const textInput = (
    field: "name" | "email" | "company",
    label: string | null,
    type: string,
    placeholder: string,
  ) => (
    <>
      {label !== null && <label style={labelStyle}>{label}</label>}
      <input
        style={{
          ...inputStyle,
          borderColor: fieldErrors[field] ? "#F87171" : BORDER,
          ...(field === "email" ? { marginBottom: 0 } : null),
        }}
        type={type}
        placeholder={placeholder}
        value={formData[field]}
        onChange={(e) => {
          const val = e.target.value;
          setFormData((p) => ({ ...p, [field]: val }));
          if (field === "email") {
            setFieldErrors((prev) => ({ ...prev, email: liveEmailError(val) }));
          } else if (fieldErrors[field]) {
            setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
          }
        }}
        onFocus={(e) => {
          e.target.style.borderColor = fieldErrors[field] ? "#F87171" : ACCENT;
        }}
        onBlur={(e) => {
          e.target.style.borderColor = fieldErrors[field] ? "#F87171" : BORDER;
        }}
      />
    </>
  );

  const backLabel = copy.backLabel ?? "Back";
  const thanksLine = fillTemplate(
    copy.resultThanks ?? "Thanks, {name}! Here's what we suggest for {company}",
    {
      name: formData.name,
      company: formData.company || "you",
      email: formData.email,
    },
  );
  const reachOut = fillTemplate(
    copy.resultReachOut ??
      "We'll reach out to {email} within 24 hours to discuss next steps.",
    {
      name: formData.name,
      company: formData.company,
      email: formData.email,
    },
  );

  return (
    <div style={containerStyle} className="atcon-solution-wizard">
      <style>{`
        @keyframes atcon-wizard-spin { to { transform: rotate(360deg); } }
        .atcon-solution-wizard input::placeholder { color: #4B5563; }
      `}</style>
      <div style={cardStyle}>
        {submitted && recommendation ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ marginBottom: 16 }}>
              <svg
                width="48"
                height="48"
                viewBox="0 0 48 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{ margin: "0 auto" }}
              >
                <path
                  d="M24 4L27 20L43 24L27 28L24 44L21 28L5 24L21 20L24 4Z"
                  fill="url(#atcon-star-grad)"
                />
                <defs>
                  <linearGradient
                    id="atcon-star-grad"
                    x1="5"
                    y1="4"
                    x2="43"
                    y2="44"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#60A5FA" />
                    <stop offset="1" stopColor="#34D399" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <p
              style={{
                fontFamily: FONT,
                fontSize: 12,
                color: TXT_SECONDARY,
                marginBottom: 8,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              {copy.resultEyebrow ?? "Your Personalized Recommendation"}
            </p>
            <h2 style={{ ...heading, textAlign: "center", marginBottom: 24 }}>
              {thanksLine}
            </h2>
            <div
              style={{
                background: `${ACCENT}15`,
                border: `1.5px solid ${ACCENT}40`,
                borderRadius: 14,
                padding: "20px 22px",
                textAlign: "left",
                marginBottom: 20,
              }}
            >
              <p
                style={{
                  fontFamily: FONT,
                  fontSize: 16,
                  fontWeight: 700,
                  color: TXT_PRIMARY,
                  marginBottom: 8,
                }}
              >
                {recommendation.title}
              </p>
              <p
                style={{
                  fontFamily: FONT,
                  fontSize: 13,
                  color: TXT_SECONDARY,
                  marginBottom: 16,
                  lineHeight: 1.6,
                }}
              >
                {recommendation.description}
              </p>
              <p
                style={{
                  fontFamily: FONT,
                  fontSize: 11,
                  color: TXT_SECONDARY,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  marginBottom: 10,
                }}
              >
                {copy.resultServicesLabel ?? "Included"}
              </p>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "6px 12px",
                  marginBottom: 16,
                }}
              >
                {recommendation.services.map((s) => (
                  <div
                    key={s}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontFamily: FONT,
                      fontSize: 13,
                      color: TXT_PRIMARY,
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M2 7l3.5 3.5L12 3.5"
                        stroke={ACCENT}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {s}
                  </div>
                ))}
              </div>
              <p
                style={{
                  fontFamily: FONT,
                  fontSize: 11,
                  color: TXT_SECONDARY,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                {copy.resultTimelineLabel ?? "Timeline"}
              </p>
              <p style={{ fontFamily: FONT, fontSize: 14, color: TXT_PRIMARY }}>
                {recommendation.timeline}
              </p>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <p
                style={{
                  fontFamily: FONT,
                  fontSize: 12,
                  color: TXT_SECONDARY,
                  textAlign: "left",
                  maxWidth: "70%",
                  lineHeight: 1.6,
                }}
              >
                {reachOut}
              </p>
              <button
                onClick={reset}
                style={{
                  background: "none",
                  border: "none",
                  color: TXT_SECONDARY,
                  fontFamily: FONT,
                  fontSize: 13,
                  cursor: "pointer",
                  textDecoration: "underline",
                  whiteSpace: "nowrap",
                }}
              >
                {copy.restartLabel ?? "Start over"}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              {step > 1 ? (
                <button style={backBtn} onClick={goBack}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M10 12L6 8l4-4"
                      stroke={TXT_SECONDARY}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {backLabel}
                </button>
              ) : (
                <div />
              )}
              <p
                style={{
                  fontFamily: FONT,
                  fontSize: 13,
                  color: TXT_SECONDARY,
                  whiteSpace: "nowrap",
                }}
              >
                Step {step} of {totalSteps}
              </p>
            </div>
            <div style={progressBar}>
              {Array.from({ length: totalSteps }).map((_, i) => (
                <div key={i} style={stepBar(i < step)} />
              ))}
            </div>
            {step === 1 && (
              <>
                <h2 style={heading}>{copy.step1Title}</h2>
                <p style={subtext}>{copy.optionsSubtitle}</p>
                {renderOptions(
                  challenges.map((c) => c.label),
                  "challenge",
                  formData.challenge,
                )}
              </>
            )}
            {step === 2 && (
              <>
                <h2 style={heading}>{copy.step2Title}</h2>
                <p style={subtext}>{copy.optionsSubtitle}</p>
                {renderOptions(timelines, "timeline", formData.timeline)}
              </>
            )}
            {step === 3 && (
              <>
                <h2 style={heading}>{copy.step3Title}</h2>
                <p style={subtext}>{copy.optionsSubtitle}</p>
                {renderOptions(teamSizes, "teamSize", formData.teamSize)}
              </>
            )}
            {step === 4 && (
              <>
                <h2 style={heading}>{copy.step4Title}</h2>
                <p style={subtext}>{copy.optionsSubtitle}</p>
                {renderOptions(budgets, "budget", formData.budget)}
              </>
            )}
            {step === 5 && (
              <>
                <h2 style={heading}>{copy.step5Title}</h2>
                <p style={subtext}>{copy.step5Subtitle}</p>
                {textInput(
                  "name",
                  copy.nameLabel ?? "Name",
                  "text",
                  copy.namePlaceholder ?? "Your name",
                )}
                <label style={labelStyle}>{copy.emailLabel ?? "Email"}</label>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                    marginBottom: 14,
                  }}
                >
                  {textInput(
                    "email",
                    null,
                    "email",
                    copy.emailPlaceholder ?? "you@company.com",
                  )}
                  {fieldErrors.email && (
                    <p
                      style={{
                        fontFamily: FONT,
                        fontSize: 12,
                        color: "#F87171",
                        margin: 0,
                        lineHeight: 1.4,
                      }}
                    >
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
                {textInput(
                  "company",
                  copy.companyLabel ?? "Company",
                  "text",
                  copy.companyPlaceholder ?? "Company name",
                )}
                <button
                  style={submitBtn}
                  onClick={handleSubmit}
                  disabled={isSubmitDisabled}
                >
                  {submitting ? (
                    <>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 18 18"
                        fill="none"
                        style={{
                          animation: "atcon-wizard-spin 1s linear infinite",
                        }}
                      >
                        <circle
                          cx="9"
                          cy="9"
                          r="7"
                          stroke={BTN_TEXT}
                          strokeWidth="2"
                          strokeDasharray="30"
                          strokeDashoffset="10"
                        />
                      </svg>
                      {copy.submittingLabel ?? "Working…"}
                    </>
                  ) : (
                    <>{copy.submitLabel ?? "Get my recommendation"}</>
                  )}
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
