export type JobType =
  | "FULL_TIME"
  | "PART_TIME"
  | "REMOTE"
  | "HYBRID"
  | "INTERNSHIP";
export type JobStatus = "DRAFT" | "ACTIVE" | "CLOSED" | "EXPIRED";

export interface Company {
  id: string;
  name: string;
  logoUrl?: string;
  bannerUrl?: string;
  coverUrl?: string;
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
  createdAt?: string;
  updatedAt?: string;
  activeJobCount?: number;
  topJobTitles?: string[];
  verified?: boolean;
  ownerEmail?: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  requirements?: string;
  benefits?: string;
  experience?: string;
  level?: string;
  education?: string;
  quantity?: number;
  workMode?: string;
  location?: string;
  category?: string;
  salaryMin?: number;
  salaryMax?: number;
  isNegotiable: boolean;
  currency: string;
  jobType: JobType;
  status: JobStatus;
  skills: string[];
  deadline?: string;
  createdAt: string;
  updatedAt?: string;
  applicationCount?: number;
  isExpired?: boolean;
  /** Trang gốc khi tin được Admin nhập từ URL bên ngoài. */
  sourceUrl?: string;
  /** false khi công ty chưa có tài khoản HR nhận hồ sơ trong hệ thống. */
  canApplyInternally?: boolean;
  company: Company;
}

export interface CategoryStat {
  name: string;
  jobCount: number;
}

// Chuẩn hóa cấu hình Page của Spring Boot JPA
export interface PageResponse<T> {
  content: T[];
  totalElements?: number;
  totalPages?: number;
  size?: number;
  number?: number;
  first?: boolean;
  last?: boolean;
  empty?: boolean;
  // Hỗ trợ cả trường hợp bọc trong object page
  page?: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface PublicStats {
  totalJobs: number;
  totalActiveJobs: number;
  totalCompanies: number;
  totalCandidates: number;
  totalApplications: number;
}
