import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy-page";

export const metadata: Metadata = {
  title: "Refund Policy · Star Legends Contributions",
  description:
    "Refunds are admin-approved for errors and duplicates. Drives are keep-what-you-raise, and an approved refund returns the full amount you paid.",
};

export default function RefundPolicyPage() {
  return (
      <PolicyPage
        title="Refund Policy"
        intro="Contributions support a cause and are generally final. This page explains the exceptions."
        sections={[
          {
            heading: "No automatic refunds",
            paragraphs: [
              "Drives are keep-what-you-raise: money raised goes to the cause even if the target is not reached. Contributions are not automatically refunded if a target is missed, if a drive ends, or if you change your mind after paying.",
            ],
          },
          {
            heading: "When a refund can be approved",
            paragraphs: [
              "A Star Legends admin can approve a refund for a genuine problem, for example a duplicate payment (you paid twice for the same contribution), a payment made in error, or the wrong amount taken.",
              "Every refund needs admin approval, and the admin who requests a refund cannot be the one who approves it. This keeps refunds honest and accounted for.",
            ],
          },
          {
            heading: "You get the full amount back",
            paragraphs: [
              "If a refund is approved, the full amount you paid comes back, including the processing fee added on top. For example, on a GH₵100.00 contribution you pay GH₵101.99 in total; if that contribution is refunded, the full GH₵101.99 comes back. The payment provider keeps its processing fee either way, and Star Legends absorbs that cost. It is never deducted from your refund.",
            ],
          },
          {
            heading: "How to ask",
            paragraphs: [
              "Contact the Star Legends team with your receipt, the date, the amount and what went wrong. If a refund is approved, it goes back through the original payment method. Timing depends on the payment provider and your bank or mobile money network.",
            ],
          },
        ]}
      />
  );
}
