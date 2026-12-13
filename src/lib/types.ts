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
