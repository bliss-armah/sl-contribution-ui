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
import { EmptyState, Eyebrow } from "@/components/brand";
import { LeaderboardList } from "@/components/leaderboard-list";
import { HeroItem, Reveal, RotatingIcon } from "@/components/motion";
import {
  PausedBanner,
  primaryButtonClassName,
  secondaryButtonClassName,
} from "@/components/ui";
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
    body: "Money raised goes to the project or member even if the target is missed.",
  },
] as const;

const STEPS = [
  {
    icon: HandHeart,
    title: "Choose what to support",
    body: "Every contribution is set up for our old school community, with a clear target and story.",
  },
  {
    icon: Smartphone,
    title: "Give any amount",
    body: "From GH₵1 upward, by mobile money or card. Give with your name, or quietly and anonymously.",
  },
  {
    icon: Share2,
    title: "Share with members",
    body: "Send it to fellow old school members on WhatsApp and watch the progress bar move together.",
  },
] as const;

const PROOF_CHIPS = [
  "MTN MoMo",
  "Telecel Cash",
  "AT Money",
  "Instant receipts",
  "Member leaderboard",
  "Badges",
  "Keep-what-you-raise",
  "Old school members",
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
            The next contribution for members is being prepared. When it
            opens, it will appear here.
          </p>
        </EmptyState>
      ) : (
        <>
          <p className="mb-8 text-center text-[15px] text-ink-soft">
            <span className="mr-1.5 text-xl font-semibold tracking-[-0.02em] text-ink">
              {formatGhs(
                result.campaigns.reduce(
                  (sum, campaign) => sum + campaign.raisedAmountPesewas,
                  0,
                ),
              )}
            </span>{" "}
            raised so far across {result.campaigns.length}{" "}
            {result.campaigns.length === 1 ? "active contribution" : "active contributions"}.
          </p>
          <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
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
    <section
      aria-labelledby="leaderboard-teaser"
      className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8"
    >
      <Reveal>
        <div className="rounded-[2rem] bg-paper px-5 py-10 shadow-card sm:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-accent-deep">
                <Trophy aria-hidden="true" className="h-4 w-4" />
                Member leaderboard
              </p>
              <h2
                id="leaderboard-teaser"
                className="mt-3 text-[32px] md:text-[44px]"
              >
                Members leading the way
              </h2>
            </div>
            <Link
              href="/leaderboard"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-cream px-6 text-sm font-semibold text-ink transition-colors hover:bg-sand"
            >
              Full leaderboard
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 rounded-[1.5rem] bg-cream p-2.5 sm:p-6">
            <LeaderboardList entries={entries.slice(0, 5)} />
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default function Home() {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
      {/* Hero: clean mobbin stage, rotating slot-machine icon. */}
      <section className="mx-auto w-full max-w-6xl overflow-x-clip px-5 pb-16 pt-16 sm:px-8 md:pt-20">
        <div className="flex flex-col items-center gap-7 text-center">
          <HeroItem delay={0}>
            <h1 className="max-w-3xl text-[40px] font-semibold leading-[1.05] tracking-[-0.02em] md:text-[64px]">
              For the old school,
              <RotatingIcon offset={0} />
              <br />
              by the old school.
            </h1>
          </HeroItem>
          <HeroItem delay={0.12}>
            <p className="max-w-xl text-[17px] leading-[1.55] text-ink-soft md:text-[19px]">
              Our private contribution space for Star Legends old school
              members. Support a project or a fellow member with any
              amount, track the progress, and see where you stand among
              members.
            </p>
          </HeroItem>
          <HeroItem delay={0.18}>
            <p className="text-[15px] text-ink-soft">
              <span className="mr-1.5 font-semibold text-ink">Mobile money first</span>
              MTN, Telecel and AT, plus cards
            </p>
          </HeroItem>
          <HeroItem delay={0.24} className="w-full">
            <div className="mx-auto flex w-full max-w-sm flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:justify-center">
              <a
                href="#active-contributions"
                className={`${primaryButtonClassName} group w-full sm:w-auto`}
              >
                See active contributions
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                />
              </a>
              <Link
                href="/leaderboard"
                className={`${secondaryButtonClassName} w-full sm:w-auto`}
              >
                <Trophy aria-hidden="true" className="h-4 w-4 text-accent-deep" />
                Leaderboard
              </Link>
            </div>
          </HeroItem>
        </div>
      </section>

      {/* Proof chips */}
      <section aria-label="Ways to give" className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
        <Reveal>
          <ul className="flex flex-wrap justify-center gap-3">
            {PROOF_CHIPS.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-line bg-cream px-6 py-3 text-[15px] font-semibold text-ink shadow-card"
              >
                {chip}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* Active campaigns */}
      <section
        aria-labelledby="active-contributions"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 pb-24 sm:px-8"
      >
        <Reveal>
          <div className="flex flex-col items-center text-center">
            <Eyebrow>Open for members</Eyebrow>
            <h2
              id="active-contributions"
              className="mt-3 text-[32px] md:text-[44px]"
            >
              Active contributions
            </h2>
          </div>
        </Reveal>
        <div className="mt-10">
          <Suspense
            fallback={
              <p className="text-center text-[15px] leading-7 text-ink-soft">
                Loading contributions…
              </p>
            }
          >
            <ActiveCampaigns />
          </Suspense>
        </div>
      </section>

      {/* How it works */}
      <section
        aria-labelledby="how-it-works"
        className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8"
      >
        <Reveal>
          <div className="flex flex-col items-center text-center">
            <Eyebrow>Simple by design</Eyebrow>
            <h2 id="how-it-works" className="mt-3 text-[32px] md:text-[44px]">
              How it works
            </h2>
          </div>
        </Reveal>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <Reveal
                delay={index * 0.08}
                className="relative h-full rounded-[2rem] bg-paper p-8 shadow-card"
              >
                <span
                  aria-hidden="true"
                  className="absolute right-7 top-6 text-[28px] font-semibold tracking-[-0.02em] text-faint"
                >
                  {index + 1}
                </span>
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-ink-fixed text-cream-fixed">
                  <step.icon aria-hidden="true" className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-[20px] font-semibold tracking-[-0.01em]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[15px] leading-[1.55] text-ink-soft">
                  {step.body}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
        <p className="mt-8 flex items-center justify-center gap-2 text-center text-sm font-medium text-ink-soft">
          <CreditCard aria-hidden="true" className="h-4 w-4 shrink-0 text-accent-deep" />
          Payments are processed securely by Paystack. Star Legends never
          sees your card or MoMo PIN.
        </p>
      </section>

      {/* Trust points */}
      <section
        aria-label="Why give through Star Legends"
        className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8"
      >
        <Reveal>
          <ul className="grid gap-x-8 gap-y-8 rounded-[2rem] bg-paper p-8 shadow-card sm:grid-cols-2 sm:p-10 lg:grid-cols-4">
            {TRUST_POINTS.map((point) => (
              <li key={point.title}>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream text-accent-deep">
                  <point.icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <span className="mt-4 block text-[15px] font-semibold text-ink">
                  {point.title}
                </span>
                <span className="mt-1 block text-[15px] leading-[1.55] text-ink-soft">
                  {point.body}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <Suspense fallback={null}>
        <LeaderboardTeaser />
      </Suspense>
    </main>
  );
}
