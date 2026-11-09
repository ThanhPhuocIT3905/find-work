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
  createdAt: string;
  updatedAt?: string;
}
