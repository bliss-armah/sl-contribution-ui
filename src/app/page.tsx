import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Trophy } from "lucide-react";
import { CampaignCard } from "@/components/campaign-card";
import { EmptyState, Eyebrow, Logo } from "@/components/brand";
import { LeaderboardList } from "@/components/leaderboard-list";
import { Reveal } from "@/components/motion";
import {
  PausedBanner,
  primaryButtonClassName,
  secondaryButtonClassName,
} from "@/components/ui";
import { fetchPublicSettings } from "@/lib/admin";
import { fetchActiveCampaigns } from "@/lib/campaigns";
import { formatGhs } from "@/lib/format";
import { fetchGlobalLeaderboard, getOptionalUser } from "@/lib/users";

const STEPS = [
  {
    title: "Choose a cause",
    body: "Every contribution is set up by the Star Legends team with a clear story, a target and a deadline. Open the ones that matter to you.",
  },
  {
    title: "Log in and give",
    body: "Sign in once so your gifts stay on your account. Pick an amount from GH₵1 upward, pay by mobile money or card, and your receipt arrives straight away.",
  },
  {
    title: "Watch it come together",
    body: "Follow the progress, share the link with fellow members, and earn your place on the member leaderboard if you choose to be seen.",
  },
] as const;

const PROMISES = [
  {
    title: "Fees come on top, not out of your gift.",
    body: "Payment processing is added to what you pay, so the full amount you choose reaches the cause.",
  },
  {
    title: "Keep what you raise.",
    body: "Money raised stays with the cause even when the target is missed. A target is a goal, not a promise.",
  },
  {
    title: "Refunds are never one person's call.",
    body: "A refund needs one admin to request it and a different admin to approve it, and every step is written to an audit log.",
  },
] as const;

async function HeroActions() {
  const user = await getOptionalUser();
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      {user ? (
        <>
          <a href="#open" className={`${primaryButtonClassName} group`}>
            See open contributions
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            />
          </a>
          <Link
            href="/me"
            className={`${secondaryButtonClassName} border border-line-strong`}
          >
            My space
          </Link>
        </>
      ) : (
        <>
          <Link href="/login?next=%2F%23open" className={`${primaryButtonClassName} group`}>
            Log in to give
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
          <a
            href="#open"
            className={`${secondaryButtonClassName} border border-line-strong`}
          >
            See open contributions
          </a>
        </>
      )}
    </div>
  );
}

async function ActiveCampaigns() {
  const [result, settings, user] = await Promise.all([
    fetchActiveCampaigns(),
    fetchPublicSettings(),
    getOptionalUser(),
  ]);
  const paused = settings?.contributionsEnabled === false;
  const signedIn = Boolean(user);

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
          title="Nothing is open right now"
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
          <p className="mb-8 text-[15px] text-ink-soft">
            <span className="mr-1.5 text-xl font-semibold tracking-[-0.02em] text-ink">
              {formatGhs(
                result.campaigns.reduce(
                  (sum, campaign) => sum + campaign.raisedAmountPesewas,
                  0,
                ),
              )}
            </span>{" "}
            raised so far across {result.campaigns.length}{" "}
            {result.campaigns.length === 1
              ? "open contribution"
              : "open contributions"}
            .
          </p>
          <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {result.campaigns.map((campaign, i) => (
              <li key={campaign.id}>
                <Reveal delay={i * 0.08} className="h-full">
                  <CampaignCard campaign={campaign} signedIn={signedIn} />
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
      className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 md:pb-28"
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
                className="mt-3 font-serif text-[36px] font-normal md:text-[48px]"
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

async function ClosingCall() {
  const user = await getOptionalUser();
  if (user) return null;
  return (
    <section className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 md:pb-28">
      <Reveal>
        <div className="rounded-[2rem] bg-ink-fixed px-6 py-14 text-center text-cream-fixed sm:px-12 md:py-20">
          <h2 className="mx-auto max-w-2xl font-serif text-[40px] font-normal leading-[1.05] tracking-[-0.01em] md:text-[60px]">
            Ready when <em>you</em> are.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[17px] leading-[1.6] text-cream-fixed/75">
            Create an account in under a minute, or log in to pick up where
            you left off.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex h-12 items-center justify-center rounded-full bg-cream-fixed px-8 text-[15px] font-semibold text-ink-fixed transition-opacity hover:opacity-90"
            >
              Create your account
            </Link>
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center rounded-full border border-cream-fixed/40 px-8 text-[15px] font-semibold text-cream-fixed transition-colors hover:bg-cream-fixed/10"
            >
              Log in
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

const FOOTER_LINK =
  "inline-flex min-h-11 items-center text-[15px] text-ink-soft transition-colors hover:text-ink";

function HomeFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-cream/85 backdrop-blur-sm">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr] md:py-16">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs font-serif text-[22px] leading-[1.3] text-ink">
            Our private contribution space for old school members.
          </p>
          <p className="mt-3 max-w-xs text-[15px] leading-[1.6] text-ink-soft">
            Support projects and fellow members, and watch each goal move
            closer, together.
          </p>
        </div>
        <nav aria-label="Explore">
          <p className="text-[15px] font-semibold text-ink">Explore</p>
          <ul className="mt-3">
            <li>
              <Link href="/#open" className={FOOTER_LINK}>
                Open contributions
              </Link>
            </li>
            <li>
              <Link href="/leaderboard" className={FOOTER_LINK}>
                Leaderboard
              </Link>
            </li>
            <li>
              <Link href="/me" className={FOOTER_LINK}>
                My space
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Policies">
          <p className="text-[15px] font-semibold text-ink">Policies</p>
          <ul className="mt-3">
            <li>
              <Link href="/terms" className={FOOTER_LINK}>
                Terms
              </Link>
            </li>
            <li>
              <Link href="/privacy" className={FOOTER_LINK}>
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/refund-policy" className={FOOTER_LINK}>
                Refund Policy
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto w-full max-w-6xl px-5 py-6 text-sm leading-6 text-muted sm:px-8">
          © 2026 Star Legends Contributions. Money raised goes to the cause
          even if the target is not reached.
        </p>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <>
      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col">
        <section>
          <div className="mx-auto w-full max-w-6xl px-5 pb-24 pt-20 sm:px-8 md:pb-36 md:pt-32">
            <Eyebrow>Star Legends Contributions</Eyebrow>
            <h1 className="mt-6 max-w-4xl font-serif text-[52px] font-normal leading-[1] tracking-[-0.02em] md:text-[96px]">
              For the old school, by the <em>old school.</em>
            </h1>
            <p className="mt-8 max-w-xl text-[17px] leading-[1.65] text-ink-soft md:text-[19px]">
              When one of us needs a hand, or the place we grew up in needs
              rebuilding, a contribution opens here. Give what you can by
              mobile money or card, see exactly where it stands, and know every
              cedi is accounted for.
            </p>
            <div className="mt-10">
              <Suspense fallback={<div className="h-12" />}>
                <HeroActions />
              </Suspense>
            </div>
            <p className="mt-6 text-sm text-muted">
              MTN MoMo · Telecel Cash · AT Money · Cards
            </p>
          </div>
        </section>

        <section
          aria-labelledby="how-it-works"
          className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 md:pb-28"
        >
          <Reveal>
            <h2
              id="how-it-works"
              className="max-w-2xl font-serif text-[40px] font-normal leading-[1.05] tracking-[-0.01em] md:text-[60px]"
            >
              Three steps. No paperwork.
            </h2>
          </Reveal>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <Reveal delay={index * 0.08}>
                  <div className="border-t border-line-strong pt-6">
                    <span
                      aria-hidden="true"
                      className="font-serif text-[44px] leading-none text-faint"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-4 text-[20px] font-semibold tracking-[-0.01em]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[16px] leading-[1.65] text-ink-soft">
                      {step.body}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="open"
          aria-labelledby="open-contributions"
          className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 pb-20 sm:px-8 md:pb-28"
        >
          <Reveal>
            <Eyebrow>Open for members</Eyebrow>
            <h2
              id="open-contributions"
              className="mt-4 font-serif text-[40px] font-normal leading-[1.05] tracking-[-0.01em] md:text-[60px]"
            >
              Open right now
            </h2>
            <p className="mt-4 max-w-xl text-[16px] leading-[1.65] text-ink-soft">
              Log in to open a contribution and give. It takes a few seconds,
              and your gifts stay on your account.
            </p>
          </Reveal>
          <div className="mt-10">
            <Suspense
              fallback={
                <p className="text-[15px] leading-7 text-ink-soft">
                  Loading contributions…
                </p>
              }
            >
              <ActiveCampaigns />
            </Suspense>
          </div>
        </section>

        <section
          aria-labelledby="promise"
          className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 md:pb-28"
        >
          <Reveal>
            <div className="grid gap-12 rounded-[2rem] bg-paper px-6 py-12 shadow-card sm:px-10 md:grid-cols-[1fr_1.2fr] md:gap-16 md:py-16">
              <div>
                <Eyebrow>Our promise</Eyebrow>
                <h2
                  id="promise"
                  className="mt-4 font-serif text-[40px] font-normal leading-[1.05] tracking-[-0.01em] md:text-[56px]"
                >
                  Every cedi, accounted for.
                </h2>
              </div>
              <ul className="flex flex-col gap-8">
                {PROMISES.map((promise) => (
                  <li
                    key={promise.title}
                    className="border-t border-line-strong pt-5"
                  >
                    <h3 className="text-[18px] font-semibold tracking-[-0.01em]">
                      {promise.title}
                    </h3>
                    <p className="mt-2 text-[16px] leading-[1.65] text-ink-soft">
                      {promise.body}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </section>

        <Suspense fallback={null}>
          <LeaderboardTeaser />
        </Suspense>

        <Suspense fallback={null}>
          <ClosingCall />
        </Suspense>
      </main>
      <HomeFooter />
    </>
  );
}
