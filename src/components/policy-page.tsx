import Link from "next/link";
import { Eyebrow } from "./brand";
import { SiteShell } from "./ui";

export interface PolicySection {
  heading: string;
  paragraphs: string[];
}

/** Shared plain-language policy page (Terms, Privacy, Refund Policy). */
export function PolicyPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: PolicySection[];
}) {
  return (
    <SiteShell>
      <div className="mx-auto w-full max-w-2xl">
        <Eyebrow>Star Legends</Eyebrow>
        <h1 className="mt-3 text-5xl font-semibold leading-tight tracking-tight">
          {title}
        </h1>
        <p className="mt-5 text-lg leading-8 text-ink-soft">{intro}</p>
        {sections.map((section) => (
          <section key={section.heading} className="mt-12">
            <h2 className="text-2xl font-semibold tracking-tight">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="mt-3 text-base leading-8 text-ink-soft"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        <section className="mt-14 rounded-[2rem] bg-paper p-7 shadow-card">
          <h2 className="text-2xl font-semibold tracking-tight">Contact</h2>
          <p className="mt-3 text-base leading-8 text-ink-soft">
            Questions about this page? Contact the Star Legends team and we
            will help.
          </p>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <Link
              href="/terms"
              className="inline-flex min-h-11 items-center text-accent-deep underline underline-offset-4"
            >
              Terms
            </Link>
            <Link
              href="/privacy"
              className="inline-flex min-h-11 items-center text-accent-deep underline underline-offset-4"
            >
              Privacy
            </Link>
            <Link
              href="/refund-policy"
              className="inline-flex min-h-11 items-center text-accent-deep underline underline-offset-4"
            >
              Refund Policy
            </Link>
          </p>
        </section>
      </div>
    </SiteShell>
  );
}
