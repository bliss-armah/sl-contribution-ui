import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy-page";

export const metadata: Metadata = {
  title: "Terms · Star Legends Contributions",
  description:
    "How Star Legends contributions work: admin-created causes, keep-what-you-raise, and the processing fee added on top.",
};

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms"
      intro="These terms explain, in plain language, how contributing on Star Legends works. By contributing, you agree to them."
      sections={[
        {
          heading: "What Star Legends Contributions is",
          paragraphs: [
            "Star Legends runs contribution drives for causes. Each drive is created and managed by a Star Legends admin. Members of the public cannot create their own drives here.",
            "You do not need an account to contribute. You choose an amount, enter your name, phone number and email, and pay by mobile money or card through our payment provider, Paystack.",
          ],
        },
        {
          heading: "Accounts and leaderboards",
          paragraphs: [
            "An account is optional and is never required to contribute. It gives you a personal space with your contribution history, totals and badges. Keep your password to yourself; activity under your account is treated as yours.",
            "By default, your display name, avatar and total given appear on the global and campaign leaderboards, and your public profile page shows your name, avatar, total given and badges. You can opt out in your profile settings, which removes you from leaderboards and hides your total and badges on your profile. Only upload an avatar you have the right to use; it is shown publicly.",
            "Contributions made while signed in are normally linked to your account. If one is not linked, or you contributed as a guest, you can claim it into your account with its payment reference and the phone number you used.",
          ],
        },
        {
          heading: "Keep what you raise",
          paragraphs: [
            "Drives are keep-what-you-raise. Money raised goes to the cause even if the target is not reached. Contributions are not automatically refunded if a target is missed, if a drive ends early, or if a drive raises more than its target.",
            "A target is a goal, not a promise. Reaching or missing it does not change where your contribution goes.",
          ],
        },
        {
          heading: "The processing fee",
          paragraphs: [
            "Our payment provider charges a processing fee of 1.95%. That fee is added on top of your contribution, so the full amount you choose reaches the cause.",
            "For example, if you contribute GH₵100.00, processing of GH₵1.99 is added and you pay GH₵101.99 in total. The cause receives your full GH₵100.00. The exact total is always shown before you pay.",
          ],
        },
        {
          heading: "Refunds",
          paragraphs: [
            "Refunds are the exception, not the rule. A refund is only made when a Star Legends admin approves one, for example for a duplicate payment or a payment made in error. See the Refund Policy for details.",
            "An approved refund returns the full amount you paid, including the processing fee. The payment provider keeps its fee either way, and Star Legends absorbs that cost; it is never deducted from your refund.",
          ],
        },
        {
          heading: "Your details and receipts",
          paragraphs: [
            "We ask for your name, phone number and email so we can process your payment, send your receipt, and keep proper records. Your email receipt is your proof of contribution.",
            "If you choose to contribute anonymously, your name is not shown publicly. Star Legends admins can still see it for records. See the Privacy page for how your details are handled.",
          ],
        },
        {
          heading: "Paused contributions",
          paragraphs: [
            "Star Legends may pause contributions at any time, for example for maintenance or while a problem is investigated. While contributions are paused, no new payments can be started. Contributions already completed are not affected.",
          ],
        },
      ]}
    />
  );
}
