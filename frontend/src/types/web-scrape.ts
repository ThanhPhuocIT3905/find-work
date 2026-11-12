/** Kiểu dữ liệu cho các tính năng đọc nội dung web bằng WaterCrawl. */

export interface ScrapedContent {
  url: string;
  title: string;
  content: string;
  contentLength: number;
  truncated: boolean;
}

export interface CompanyProfile {
  name: string;
  website: string;
  location: string;
  industry: string;
  companySize: string;
  foundedYear: number | null;
  description: string;
  culture: string;
  benefits: string;
  phone: string;
  email: string;
  logoUrl?: string;
  sourceUrl: string;
  provider: string;
}

export interface JobDraft {
  title: string;
  companyName: string;
  location: string;
  workMode: string;
  level: string;
  experience: string;
  education: string;
  salaryMin: number | null;
  salaryMax: number | null;
  negotiable: boolean;
  skills: string[];
  description: string;
  requirements: string;
  benefits: string;
  category: string;
  sourceUrl: string;
  provider: string;
}

export interface JobImportResult {
  id: string;
  title: string;
  companyName: string;
  sourceUrl: string;
}
