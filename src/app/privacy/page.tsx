import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy-page";

export const metadata: Metadata = {
  title: "Privacy · Star Legends Contributions",
  description:
    "What details Star Legends collects when you contribute, why, and how they are protected. Your details are never sold.",
};

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy"
      intro="This page explains what details we collect when you contribute, why we need them, and how they are handled. Your details are never sold."
      sections={[
        {
          heading: "What we collect",
          paragraphs: [
            "When you contribute, we collect your name, phone number, email address, the amount, and any message you choose to leave. We also keep a record of the payment itself, such as its reference and status.",
            "Card and mobile money payment details are entered with our payment provider, Paystack. We do not see or store your card number or mobile money PIN.",
          ],
        },
        {
          heading: "Why we collect it",
          paragraphs: [
            "Your phone number and email are used to process the payment and send your receipt. Your name and message may be shown on the drive page, unless you choose to contribute anonymously.",
            "We keep contribution records for accounting, to answer questions about a payment, to handle approved refunds, and to check our records against the payment provider's.",
          ],
        },
        {
          heading: "Who can see it",
          paragraphs: [
            "Publicly, only your name (or “Anonymous”), amount, message and how long ago you contributed are shown. Your phone number and email are never shown publicly.",
            "Star Legends admins see phone numbers and emails masked by default. An admin can reveal the full details when there is a real need, for example to sort out a payment problem, and every reveal is recorded in an audit log.",
            "We share the details needed to take payment with Paystack. We do not sell your details to anyone, and we do not share them for marketing.",
          ],
        },
        {
          heading: "Accounts and leaderboards",
          paragraphs: [
            "You need an account to contribute. When you create one, we store your email address, display name, username and, if you upload one, your avatar, so you can see your contribution history, totals and badges in your personal space. You can also claim a contribution made before accounts were required into your account with its payment reference and the phone number you used.",
            "By default, account holders appear on the global and campaign leaderboards with their display name, avatar and total given, and each account has a public profile page showing that name, avatar, total given and badges. Your avatar is public wherever it is shown. Your email address and phone number are never shown on a leaderboard or profile.",
            "You can opt out of leaderboards in your profile settings at any time. Opting out removes you from the leaderboards and hides your total given and badges on your public profile; your display name and avatar remain visible on that profile page. You can also remove your avatar in your profile settings.",
          ],
        },
        {
          heading: "Receipts",
          paragraphs: [
            "Your receipt is sent to the email address you give us. Keep it as your proof of contribution. If your receipt does not arrive, contact the Star Legends team with the date and amount and we will look it up.",
          ],
        },
        {
          heading: "Your choices",
          paragraphs: [
            "You can contribute anonymously so your name is not shown publicly. If you have an account, you can opt out of leaderboards, hide your total and badges, and remove your avatar from your profile settings. If you believe a record about you is wrong, contact the Star Legends team and we will check it. Financial records may need to be kept even after a correction, for accounting.",
          ],
        },
      ]}
    />
  );
}
