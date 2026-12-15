export type CampaignStatus = "draft" | "active" | "paused" | "closed";

export interface RecentContributor {
  /** Display name; already "Anonymous" when the contributor opted out. */
  name: string;
  amountPesewas: number;
  message?: string | null;
  createdAt: string;
}

export interface Campaign {
  id: string;
  slug: string;
  title: string;
  story: string;
  photoUrl: string | null;
  category: string | null;
  targetAmountPesewas: number;
  raisedAmountPesewas: number;
  contributorCount: number;
  deadline: string | null;
  status: CampaignStatus;
  createdAt: string;
  updatedAt: string;
  /** Present on GET /campaigns/:slug; absent on list responses. */
  recentContributors?: RecentContributor[];
}

export type ContributionStatus =
  | "initiated"
  | "pending"
  | "success"
  | "failed"
  | "abandoned"
  | "refunded";

/** POST /campaigns/:slug/contributions success body (201). */
export interface CreateContributionResponse {
  reference: string;
  authorizationUrl: string;
  /**
   * Whether the contribution was attached to the signed-in account.
   * False when signed in but unlinked (e.g. stale session retried as
   * guest); absent on older API responses.
   */
  linkedToAccount?: boolean;
  amountPesewas: number;
  chargedPesewas: number;
  processingPesewas: number;
}

/** GET /contributions/:reference/status body. */
export interface ContributionStatusResponse {
  status: string;
  amountPesewas: number;
  campaign: { title: string; slug: string };
  createdAt: string;
}

/** One row of GET /admin/campaigns/:id/contributions. */
export interface AdminContribution {
  id?: string;
  name: string;
  phone: string;
  email: string;
  anonymous?: boolean;
  message?: string | null;
  amountPesewas: number;
  chargedPesewas: number;
  /** Actual provider fee once known; may be null/absent before that. */
  feePesewas?: number | null;
  processingPesewas?: number | null;
  /** Net landed >1 pesewa from intended (actual fee drifted). */
  feeDrift?: boolean;
  status: string;
  reference: string;
  createdAt: string;
}

export interface Admin {
  id: string;
  email: string;
  displayName: string;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: ApiFieldError[];
  };
}

/** GET /settings and GET/PATCH /admin/settings. */
export interface PlatformSettings {
  contributionsEnabled: boolean;
  paymentsConfigured?: boolean;
}

/** GET /admin/dashboard. */
export interface AdminDashboard {
  totalRaisedPesewas: number;
  contributionsCount: number;
  activeCampaigns: number;
  totalCampaigns: number;
  pendingRefundRequests: number;
  contributionsEnabled: boolean;
}

export type RefundStatus =
  | "pending"
  | "processing"
  | "processed"
  | "rejected"
  | "failed";

/** One row of GET /admin/refund-requests. */
export interface RefundRequest {
  id: string;
  contributionId: string;
  reference: string;
  campaignTitle: string;
  campaignSlug: string;
  amountPesewas: number;
  /** Fee Paystack keeps, absorbed by Star Legends; null if unknown. */
  feeKeptPesewas: number | null;
  status: RefundStatus;
  reason: string;
  rejectReason: string | null;
  failureReason: string | null;
  requestedByEmail: string | null;
  approvedByEmail: string | null;
  rejectedByEmail: string | null;
  providerRefundId: string | null;
  /** Our stable refund reference sent to Paystack. */
  providerReference?: string | null;
  /** Last provider-side state for a queued refund. */
  providerStatus?: string | null;
  createdAt: string;
  decidedAt: string | null;
  completedAt: string | null;
}

export interface RefundRequestPage {
  refundRequests: RefundRequest[];
  total: number;
  limit: number;
  offset: number;
}

/** GET /admin/reconciliation. Summary is null when not configured. */
export interface ReconciliationReport {
  configured: boolean;
  generatedAt: string;
  truncated: boolean;
  summary: {
    local: {
      count: number;
      grossPesewas: number;
      feesPesewas: number;
      netPesewas: number;
      refundedCount: number;
      refundedPesewas: number;
    };
    paystack: {
      count: number;
      grossPesewas: number;
      feesPesewas: number;
      netPesewas: number;
      refundedCount?: number;
      refundedPesewas?: number;
    };
    mismatchCount: number;
  } | null;
  mismatches: Array<{
    type: string;
    reference: string;
    localStatus: string | null;
    paystackStatus: string | null;
    localChargedPesewas: number | null;
    paystackAmountPesewas: number | null;
    localFeePesewas: number | null;
    paystackFeePesewas: number | null;
  }>;
}

/** One row of GET /admin/audit. */
export interface AuditEntry {
  id: string;
  actorEmail: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  details: unknown;
  createdAt: string;
}

export interface AuditPage {
  entries: AuditEntry[];
  total: number;
  limit: number;
  offset: number;
}

/** GET /admin/contributions/:id/reveal (audit-logged server-side). */
export interface RevealedContact {
  id: string;
  phone: string;
  email: string | null;
}

/** Contributor account. Separate from Admin; never shares a session. */
export interface User {
  id: string;
  email: string;
  displayName: string;
  username: string;
  avatarUrl: string | null;
  leaderboardOptOut: boolean;
  createdAt: string;
}

export interface Badge {
  id: string;
  label: string;
  earned: boolean;
}

/** GET /users/me/stats. */
export interface UserStats {
  totalGivenPesewas: number;
  contributionCount: number;
  campaignsSupported: number;
  memberSince: string;
  badges: Badge[];
}

/**
 * One row of GET /users/me/contributions. The campaign may arrive nested
 * ({ campaign: { title, slug } }) or flat (campaignTitle/campaignSlug);
 * both are read defensively in lib/users.ts.
 */
export interface MyContribution {
  id?: string;
  amountPesewas: number;
  status: string;
  reference: string;
  createdAt: string;
  anonymous?: boolean;
  campaignTitle: string | null;
  campaignSlug: string | null;
}

export interface MyContributionsPage {
  contributions: MyContribution[];
  total: number;
  limit: number;
  offset: number;
}

/** One normalized leaderboard row (global or per-campaign). */
export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  username: string | null;
  avatarUrl: string | null;
  totalGivenPesewas: number;
  contributionCount: number;
}

/** GET /users/:username. totalGivenPesewas is null when kept private. */
export interface PublicProfile {
  displayName: string;
  username: string;
  avatarUrl: string | null;
  memberSince: string | null;
  totalGivenPesewas: number | null;
  badges: Badge[];
}
