import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  CreditCard,
  HandHeart,
  ReceiptText,
  Share2,
  ShieldCheck,
  Smartphone,
  Trophy,
} from "lucide-react";
import { CampaignCard } from "@/components/campaign-card";
import { EmptyState, Eyebrow, StarMark } from "@/components/brand";
import { LeaderboardList } from "@/components/leaderboard-list";
import { HeroItem, Reveal } from "@/components/motion";
import { PausedBanner, primaryButtonClassName } from "@/components/ui";
import { fetchPublicSettings } from "@/lib/admin";
import { fetchActiveCampaigns } from "@/lib/campaigns";
import { formatGhs } from "@/lib/format";
import { fetchGlobalLeaderboard } from "@/lib/users";

const TRUST_POINTS = [
  {
    icon: Smartphone,
    title: "Mobile money first",
    body: "MTN, Telecel and AT MoMo, plus cards. No account needed to give.",
  },
  {
    icon: ReceiptText,
    title: "A receipt for every cedi",
    body: "Every contribution gets a reference and a receipt you can keep.",
  },
  {
    icon: ShieldCheck,
    title: "The full amount lands",
    body: "Processing is added on top, so fees never eat into your gift.",
  },
  {
    icon: HandHeart,
    title: "Keep-what-you-raise",
    body: "Money raised goes to the cause even if the target is missed.",
  },
] as const;

const STEPS = [
  {
    icon: HandHeart,
    title: "Pick a cause",
    body: "Every drive is created and checked by the Star Legends team, with a clear target and story.",
  },
  {
    icon: Smartphone,
    title: "Give any amount",
    body: "From GH₵1 upward, by mobile money or card. Give with your name, or quietly and anonymously.",
  },
  {
    icon: Share2,
    title: "Share the link",
    body: "Send the cause to your people on WhatsApp and watch the gold bar move together.",
  },
] as const;

const TICKER = [
  "MTN MoMo",
  "Telecel Cash",
  "AT Money",
  "Instant receipts",
  "Leaderboards",
  "Badges",
  "Keep-what-you-raise",
  "No account needed",
] as const;

async function ActiveCampaigns() {
  const [result, settings] = await Promise.all([
    fetchActiveCampaigns(),
    fetchPublicSettings(),
  ]);
  const paused = settings?.contributionsEnabled === false;

  return (
    <>
      {paused ? (
        <div className="mb-6">
          <PausedBanner />
        </div>
      ) : null}
      {!result.ok ? (
        <EmptyState title="Causes could not be loaded">
          <p>Please check back shortly. Nothing is wrong with your connection.</p>
        </EmptyState>
      ) : result.campaigns.length === 0 ? (
        <EmptyState
          title="No active contributions yet"
          action={
            <Link href="/leaderboard" className={primaryButtonClassName}>
              See the leaderboard
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          }
        >
          <p>
            The next cause is being prepared. When it opens, it will appear
            here, ready for your first cedi.
          </p>
        </EmptyState>
      ) : (
        <>
          <p className="mb-6 text-base text-ink-soft">
            <span className="text-xl font-extrabold tracking-[-0.02em] text-ink">
              {formatGhs(
                result.campaigns.reduce(
                  (sum, campaign) => sum + campaign.raisedAmountPesewas,
                  0,
                ),
              )}
            </span>{" "}
            raised so far across {result.campaigns.length}{" "}
            {result.campaigns.length === 1 ? "active cause" : "active causes"}.
          </p>
          <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {result.campaigns.map((campaign, i) => (
              <li key={campaign.id}>
                <Reveal delay={i * 0.08} className="h-full">
                  <CampaignCard campaign={campaign} />
                </Reveal>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

async function LeaderboardTeaser() {
  const entries = await fetchGlobalLeaderboard("all");
  if (!entries || entries.length === 0) return null;
  return (
    <section aria-labelledby="leaderboard-teaser" className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8">
      <Reveal>
      <div className="grain star-pattern overflow-hidden rounded-3xl bg-ink-fixed px-4 py-10 text-cream-fixed shadow-lift sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-gold-bright">
              <Trophy aria-hidden="true" className="h-4 w-4" />
              Leaderboard
            </p>
            <h2
              id="leaderboard-teaser"
              className="mt-3 text-3xl sm:text-4xl"
            >
              The legends giving the most
            </h2>
          </div>
          <Link
            href="/leaderboard"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-cream-fixed/40 px-5 py-2.5 text-sm font-bold text-cream-fixed transition hover:border-gold-bright hover:text-gold-bright"
          >
            Full leaderboard
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 rounded-2xl bg-paper p-2.5 text-ink sm:p-6">
          <LeaderboardList entries={entries.slice(0, 5)} />
        </div>
      </div>
      </Reveal>
    </section>
  );
}

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      {/* Hero */}
      <section className="grain star-pattern relative overflow-hidden bg-ink-fixed text-cream-fixed">
        <div aria-hidden="true" className="mesh absolute inset-0" />
        <div
          aria-hidden="true"
          className="float-a absolute -left-44 top-16 h-[460px] w-[460px] rounded-full bg-gold/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="float-b absolute -right-36 top-72 h-[400px] w-[400px] rounded-full bg-green/20 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-20">
          <HeroItem>
            <p className="inline-flex items-center gap-2 rounded-full border border-cream-fixed/20 bg-cream-fixed/5 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-gold-bright backdrop-blur">
              <StarMark className="h-3.5 w-3.5" />
              Star Legends Contributions
            </p>
          </HeroItem>
          <HeroItem delay={0.1}>
            <h1 className="mt-6 max-w-4xl text-5xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-6xl md:text-7xl">
              Small cedis.
              <br />
              <span className="grad-text">Big legends.</span>
            </h1>
          </HeroItem>
          <HeroItem delay={0.2}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cream-fixed/85 md:text-xl">
              Support a cause by contributing any amount toward its goal, paid
              securely by mobile money or card. No account needed; create one
              to track your giving, collect badges and climb the leaderboard.
            </p>
          </HeroItem>
          <HeroItem delay={0.3}>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#active-contributions"
                className={`${primaryButtonClassName} group`}
              >
                See active contributions
                <ArrowRight
                  aria-hidden="true"
                  className="h-5 w-5 transition-transform group-hover:translate-x-1"
                />
              </a>
              <Link
                href="/leaderboard"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-cream-fixed/40 px-6 py-3 text-base font-bold text-cream-fixed transition hover:-translate-y-0.5 hover:border-gold-bright hover:text-gold-bright"
              >
                <Trophy aria-hidden="true" className="h-5 w-5" />
                Leaderboard
              </Link>
            </div>
          </HeroItem>
        </div>
        {/* Trust ticker */}
        <div className="relative overflow-hidden border-t border-cream-fixed/10 py-4">
          <div className="marquee-track flex w-max items-center gap-8 pr-8">
            {[...TICKER, ...TICKER].map((item, i) => (
              <span
                key={i}
                aria-hidden={i >= TICKER.length}
                className="flex items-center gap-8 whitespace-nowrap text-sm font-semibold uppercase tracking-[0.14em] text-cream-fixed/60"
              >
                {item}
                <StarMark className="h-3 w-3 text-gold-bright" />
              </span>
            ))}
          </div>
        </div>
        <div aria-hidden="true" className="kente-rule relative h-1" />
      </section>

      {/* Trust strip */}
      <section aria-label="How contributions work" className="border-b border-line bg-paper">
        <ul className="mx-auto grid w-full max-w-6xl gap-x-8 gap-y-6 px-5 py-8 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {TRUST_POINTS.map((point) => (
            <li key={point.title} className="flex gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold-bg text-gold-deep">
                <point.icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-bold text-ink">
                  {point.title}
                </span>
                <span className="mt-1 block text-sm leading-6 text-ink-soft">
                  {point.body}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Active campaigns */}
      <section
        aria-labelledby="active-contributions"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-14 sm:px-8 sm:py-16"
      >
        <Reveal>
          <Eyebrow>Open now</Eyebrow>
          <h2 id="active-contributions" className="mt-3 text-4xl sm:text-5xl">
            Active contributions
          </h2>
        </Reveal>
        <div className="mt-8">
          <Suspense
            fallback={
              <p className="text-base leading-7 text-ink-soft">
                Loading contributions…
              </p>
            }
          >
            <ActiveCampaigns />
          </Suspense>
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-it-works" className="border-y border-line bg-sand/60">
        <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
          <Reveal>
            <Eyebrow>Simple by design</Eyebrow>
            <h2 id="how-it-works" className="mt-3 text-4xl sm:text-5xl">
              How it works
            </h2>
          </Reveal>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <Reveal
                  delay={index * 0.08}
                  className="relative h-full rounded-3xl border border-line bg-paper p-7 shadow-card"
                >
                <span
                  aria-hidden="true"
                  className="absolute right-6 top-5 text-5xl font-extrabold tracking-[-0.03em] text-gold-line"
                >
                  {index + 1}
                </span>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-ink-fixed text-gold-bright">
                  <step.icon aria-hidden="true" className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-2xl font-extrabold tracking-[-0.03em]">
                  {step.title}
                </h3>
                <p className="mt-2 text-base leading-7 text-ink-soft">
                  {step.body}
                </p>
                </Reveal>
              </li>
            ))}
          </ol>
          <p className="mt-8 flex items-center gap-2 text-sm font-medium text-ink-soft">
            <CreditCard aria-hidden="true" className="h-4 w-4 text-gold-deep" />
            Payments are processed securely by Paystack. Star Legends never
            sees your card or MoMo PIN.
          </p>
        </div>
      </section>

      <div className="pt-16">
        <Suspense fallback={null}>
          <LeaderboardTeaser />
        </Suspense>
      </div>
    </main>
  );
}
