import Link from "next/link";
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
      <h1 className="text-3xl font-semibold leading-tight tracking-tight">
        {title}
      </h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
        {intro}
      </p>
      {sections.map((section) => (
        <section key={section.heading} className="mt-10">
          <h2 className="text-lg font-semibold tracking-tight">
            {section.heading}
          </h2>
          {section.paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className="mt-3 max-w-xl text-base leading-7 text-zinc-700 dark:text-zinc-300"
            >
              {paragraph}
            </p>
          ))}
        </section>
      ))}
      <section className="mt-10 border-t border-zinc-200 pt-8 dark:border-zinc-800">
        <h2 className="text-lg font-semibold tracking-tight">Contact</h2>
        <p className="mt-3 max-w-xl text-base leading-7 text-zinc-700 dark:text-zinc-300">
          Questions about this page? Contact the Star Legends team and we
          will help.
        </p>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
          <Link href="/terms" className="underline underline-offset-4">
            Terms
          </Link>
          <Link href="/privacy" className="underline underline-offset-4">
            Privacy
          </Link>
          <Link href="/refund-policy" className="underline underline-offset-4">
            Refund Policy
          </Link>
        </p>
      </section>
    </SiteShell>
  );
}
