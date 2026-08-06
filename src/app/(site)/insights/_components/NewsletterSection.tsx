import styles from "./NewsletterSection.module.css";
import { getInsightsCopy } from "@/lib/site-settings";
import { NewsletterForm } from "./NewsletterForm";

const DEFAULT_LEAD =
  "Get our latest insights on AI, digital transformation, and technology strategy delivered monthly.";

export async function NewsletterSection({
  draft = false,
}: {
  draft?: boolean;
}) {
  const { newsletter } = await getInsightsCopy();
  return (
    <section className={styles.section} aria-labelledby="newsletter-heading">
      <div className={styles.inner}>
        <div className={styles.textBlock}>
          <span className={styles.icon} aria-hidden="true">
            <svg
              width="59"
              height="54"
              viewBox="0 0 59 54"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M29.3311 13.3325V50.6636M29.3311 13.3325C29.3311 10.5037 28.2073 7.79077 26.2071 5.79051C24.2068 3.79024 21.4938 2.6665 18.665 2.6665H5.33252C4.62532 2.6665 3.94708 2.94744 3.44702 3.4475C2.94695 3.94757 2.66602 4.62581 2.66602 5.33301V39.9976C2.66602 40.7048 2.94695 41.383 3.44702 41.8831C3.94708 42.3831 4.62532 42.6641 5.33252 42.6641H21.3315C23.4531 42.6641 25.4879 43.5069 26.9881 45.0071C28.4883 46.5073 29.3311 48.542 29.3311 50.6636M29.3311 13.3325C29.3311 10.5037 30.4548 7.79077 32.4551 5.79051C34.4553 3.79024 37.1683 2.6665 39.9971 2.6665H53.3296C54.0368 2.6665 54.715 2.94744 55.2151 3.4475C55.7152 3.94757 55.9961 4.62581 55.9961 5.33301V39.9976C55.9961 40.7048 55.7152 41.383 55.2151 41.8831C54.715 42.3831 54.0368 42.6641 53.3296 42.6641H37.3306C35.209 42.6641 33.1743 43.5069 31.6741 45.0071C30.1739 46.5073 29.3311 48.542 29.3311 50.6636"
                stroke="url(#paint0_linear_1_5439)"
                strokeWidth={5.33301}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient
                  id="paint0_linear_1_5439"
                  x1="88.1792"
                  y1="-39.8487"
                  x2="74.7099"
                  y2="104.129"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="white" stopOpacity={0} />
                  <stop offset="0.45" stopColor="#0065ED" />
                  <stop offset="0.75" stopColor="#EBFF39" />
                  <stop offset="1" stopColor="#00B84A" />
                </linearGradient>
              </defs>
            </svg>
          </span>
          <h2 id="newsletter-heading" className={styles.title}>
            {newsletter.heading}
          </h2>
          <p className={styles.lead}>
            {newsletter.lead === DEFAULT_LEAD ? (
              <>
                Get our latest insights on AI, digital transformation, and
                <br />
                technology strategy delivered monthly.
              </>
            ) : (
              newsletter.lead
            )}
          </p>
        </div>

        <NewsletterForm
          copy={{
            placeholder: newsletter.placeholder,
            submitLabel: newsletter.submitLabel,
            submittingLabel: newsletter.submittingLabel,
            note: newsletter.note,
            emailAriaLabel: newsletter.emailAriaLabel,
            successMessage: newsletter.successMessage,
            errorMessage: newsletter.errorMessage,
            invalidEmailMessage: newsletter.invalidEmailMessage,
          }}
        />
      </div>
    </section>
  );
}
