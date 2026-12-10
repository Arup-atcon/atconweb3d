import type { Metadata } from "next";
import { draftMode } from "next/headers";

import ContactForm from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import PreviewListener from "@/components/PreviewListener";
import { getContactPage, getSiteSettings, pick } from "@/lib/cms";
import {
  breadcrumbSchema,
  buildPageMetadata,
  ogImageFrom,
  readSeoGroup,
  webPageSchema,
} from "@/lib/seo";
import { FooterClock } from "@/components/FooterClock";

import { contactIntro } from "../_pg/content";
import { PageIntro } from "../_pg/PageIntro";
import { PageShell } from "../_pg/PageShell";
import p from "../_pg/pg.module.css";
import { contact } from "../_ti/content";
import t from "../_ti/ti.module.css";

export const revalidate = 60;

const DEFAULT_TITLE = "Contact Us — ATCON";
const DEFAULT_DESC =
  "Tell us what's slowing you down. We review every inquiry personally and reply fast.";

export async function generateMetadata(): Promise<Metadata> {
  const [cp, settings] = await Promise.all([
    getContactPage(),
    getSiteSettings(),
  ]);
  const seo = readSeoGroup(cp?.seo);
  return buildPageMetadata({
    path: "/contact-us",
    title: seo.title ?? DEFAULT_TITLE,
    titleAbsolute: true,
    description: seo.description ?? DEFAULT_DESC,
    image: ogImageFrom(seo.ogImage),
    noIndex: seo.noIndex,
    settings,
  });
}

export default async function ContactPage() {
  const { isEnabled: isDraft } = await draftMode();
  const cp = await getContactPage({ draft: isDraft });

  const eyebrow = pick(cp?.intro?.eyebrow, "Who we work with");
  const headline = pick(
    cp?.intro?.heading,
    "Built for growth focused organizations ready for structured transformation.",
  );
  const introBody = pick(
    cp?.intro?.body,
    "We work best with leaders who see the gap between where they are and where they need to be and are serious about closing it.",
  );
  const formHeading = pick(cp?.form?.heading, "Share your challenge.");
  const formSubmitLabel = pick(cp?.form?.submitLabel, "Send Inquiry");
  const successTitle = pick(cp?.form?.successTitle, "Thank you.");
  const successBody = pick(
    cp?.form?.successBody,
    "Your inquiry is in. We review every message personally and will get back to you shortly.",
  );
  const form = (cp?.form ?? {}) as Record<string, string | null | undefined>;

  return (
    <PageShell>
      <JsonLd
        data={[
          webPageSchema({
            path: "/contact-us",
            name: "Contact Atcon",
            description: pick(cp?.seo?.description, DEFAULT_DESC),
            type: "ContactPage",
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Contact us", path: "/contact-us" },
          ]),
        ]}
      />
      {isDraft ? <PreviewListener /> : null}
      <PageIntro {...contactIntro} />

      <section className={p.section} aria-labelledby="contact-h" id="form">
        <div className={`${t.wrap} ${p.contactGrid}`}>
          <div className={p.contactLeft}>
            <span className={t.label}>{eyebrow}</span>
            <h2 id="contact-h" className={t.h2} data-split>
              {headline}
            </h2>
            <p className={t.body}>{introBody}</p>
            <ol className={p.nextSteps} data-stagger aria-label="What happens next">
              {contact.points.map((pt, i) => (
                <li key={pt}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {pt}
                </li>
              ))}
            </ol>
            <dl className={p.details}>
              <div>
                <dt>Office</dt>
                <dd>Avenue Louise 523, 1050 Brussels</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href="mailto:connect@atconglobal.com">connect@atconglobal.com</a>
                </dd>
              </div>
              <div>
                <dt>Brussels time</dt>
                <dd>
                  <FooterClock />
                </dd>
              </div>
            </dl>
          </div>
          <div className={p.contactForm} data-wipe="up">
            <ContactForm
              heading={formHeading}
              subheading={pick(
                form.subheading,
                "We review every inquiry personally.",
              )}
              nameLabel={pick(form.nameLabel, "Name")}
              namePlaceholder={pick(form.namePlaceholder, "John Smith")}
              emailLabel={pick(form.emailLabel, "Email")}
              emailPlaceholder={pick(form.emailPlaceholder, "your@email.com")}
              companyLabel={pick(form.companyLabel, "Company")}
              companyPlaceholder={pick(form.companyPlaceholder, "Company name")}
              roleLabel={pick(form.roleLabel, "Role")}
              rolePlaceholder={pick(form.rolePlaceholder, "Your role")}
              challengeLabel={pick(
                form.challengeLabel,
                "Brief description of your challenge",
              )}
              challengePlaceholder={pick(
                form.challengePlaceholder,
                "Tell us what you’re facing…",
              )}
              note={pick(form.note, "• We review every inquiry personally.")}
              validationError={pick(
                form.validationError,
                "Please fill in your name, a valid email, and your challenge.",
              )}
              networkError={pick(
                form.networkError,
                "Network error. Please try again.",
              )}
              genericError={pick(
                form.genericError,
                "Something went wrong. Please try again.",
              )}
              submittingLabel={pick(form.submittingLabel, "Sending…")}
              submitLabel={formSubmitLabel}
              successTitle={successTitle}
              successBody={successBody}
            />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
