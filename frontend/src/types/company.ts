export interface CompanyRequest {
  name: string;
  logoUrl?: string;
  website?: string;
  description?: string;
  location?: string;
}

export interface CompanyResponse {
  id: string;
  name: string;
  logoUrl?: string;
  website?: string;
  description?: string;
  location?: string;
  createdAt: string;
}