export interface CompanyRequest {
  name: string;
  logoUrl?: string;
  website?: string;
  description?: string;
  location?: string;
  industry?: string;
  taxCode?: string;
  phone?: string;
  email?: string;
  companySize?: string;
  foundedYear?: number;
  culture?: string;
  benefits?: string;
  bannerUrl?: string;
}

export interface CompanyResponse {
  id: string;
  name: string;
  logoUrl?: string;
  website?: string;
  description?: string;
  location?: string;
  industry?: string;
  taxCode?: string;
  phone?: string;
  email?: string;
  companySize?: string;
  foundedYear?: number;
  culture?: string;
  benefits?: string;
  bannerUrl?: string;
  verified?: boolean;
  verificationNote?: string;
  ownerEmail?: string;
  createdAt: string;
  updatedAt?: string;
}

/** Công ty chưa có chủ sở hữu, nhà tuyển dụng có thể gửi yêu cầu nhận. */
export interface ClaimableCompany {
  id: string;
  name: string;
  logoUrl?: string | null;
  website?: string | null;
  location?: string | null;
  industry?: string | null;
}

/** Yêu cầu nhận công ty đang chờ admin duyệt. */
export interface CompanyClaim {
  companyId: string;
  companyName: string;
  companyLogoUrl?: string | null;
  companyWebsite?: string | null;
  requesterId: string;
  requesterEmail: string;
  requesterName: string;
  requestedAt: string;
  domainMatched: boolean;
}

/** Kết quả gửi yêu cầu nhận công ty. */
export interface CompanyClaimResult {
  status: "CLAIMED" | "PENDING";
  message: string;
  company: CompanyResponse;
}
