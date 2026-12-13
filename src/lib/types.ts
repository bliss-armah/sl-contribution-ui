export type CampaignStatus = "draft" | "active" | "paused" | "closed";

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
