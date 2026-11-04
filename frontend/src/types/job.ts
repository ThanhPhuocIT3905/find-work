export type JobType = "FULL_TIME" | "PART_TIME" | "REMOTE" | "HYBRID" | "INTERNSHIP";
export type JobStatus = "DRAFT" | "ACTIVE" | "CLOSED" | "EXPIRED";

export interface Company {
  id: string;
  name: string;
  logoUrl?: string;
  website?: string;
  description?: string;
  location?: string;
  createdAt?: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  requirements?: string;
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  isNegotiable: boolean;
  currency: string;
  jobType: JobType;
  status: JobStatus;
  skills: string[];
  deadline?: string;
  createdAt: string;
  company: Company;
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
