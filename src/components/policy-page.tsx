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
        <h1 className="mt-3 text-4xl font-semibold sm:text-5xl leading-tight tracking-tight">
          {title}
        </h1>
        <p className="mt-4 text-base leading-7 sm:mt-5 sm:text-lg sm:leading-8 text-ink-soft">{intro}</p>
        {sections.map((section) => (
          <section key={section.heading} className="mt-9 sm:mt-12">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="mt-2.5 text-[15px] leading-7 text-ink-soft sm:mt-3 sm:text-base sm:leading-8"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        <section className="mt-10 rounded-[1.75rem] bg-paper p-5 shadow-card sm:mt-14 sm:rounded-[2rem] sm:p-7">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Contact</h2>
          <p className="mt-2.5 text-[15px] leading-7 text-ink-soft sm:mt-3 sm:text-base sm:leading-8">
            Questions about this page? Contact the Star Legends team and we
            will help.
          </p>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <Link
              href="/terms"
              className="inline-block py-1 text-accent-deep underline underline-offset-4"
            >
              Terms
            </Link>
            <Link
              href="/privacy"
              className="inline-block py-1 text-accent-deep underline underline-offset-4"
            >
              Privacy
            </Link>
            <Link
              href="/refund-policy"
              className="inline-block py-1 text-accent-deep underline underline-offset-4"
            >
              Refund Policy
            </Link>
          </p>
        </section>
      </div>
    </SiteShell>
  );
}
