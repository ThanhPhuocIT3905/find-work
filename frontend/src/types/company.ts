export interface CompanyRequest {
  name: string;
  logoUrl?: string;
  website?: string;
  description?: string;
  location?: string;
  industry?: string;
  taxCode?: string;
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
  createdAt: string;
}
