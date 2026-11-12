export interface ProfileLanguageItem {
  language: string;
  certificate: string;
}

export interface ProfileExperienceItem {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current?: boolean;
  description: string;
}

export interface ProfileProjectItem {
  id: string;
  name: string;
  role: string;
  technologies: string;
  link?: string;
  description: string;
}

export interface SeekerProfile {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  location?: string | null;
  title: string;
  bio: string;
  resumeUrl: string;
  skills: string[];

  // Học vấn & Ngoại ngữ
  university?: string | null;
  major?: string | null;
  graduationYear?: number | null;
  gpa?: string | null;
  englishCert?: string | null;
  koreanCert?: string | null;
  otherLanguages?: ProfileLanguageItem[];

  // Điều kiện mong muốn
  desiredPosition?: string | null;
  jobCategory?: string | null;
  experienceMonths?: string | null;
  currentSalary?: string | null;
  workMode?: string | null;

  // Kinh nghiệm & Dự án
  experiences?: ProfileExperienceItem[];
  projects?: ProfileProjectItem[];

  createdAt: string;
  updatedAt: string;
}

export interface SeekerProfileRequest {
  fullName: string;
  phone: string;
  location?: string;
  title: string;
  bio: string;
  resumeUrl: string;
  skills: string[];

  // Học vấn & Ngoại ngữ
  university?: string;
  major?: string;
  graduationYear?: number | null;
  gpa?: string;
  englishCert?: string;
  koreanCert?: string;
  otherLanguages?: ProfileLanguageItem[];

  // Điều kiện mong muốn
  desiredPosition?: string;
  jobCategory?: string;
  experienceMonths?: string;
  currentSalary?: string;
  workMode?: string;

  // Kinh nghiệm & Dự án
  experiences?: ProfileExperienceItem[];
  projects?: ProfileProjectItem[];
}

export interface FileUploadResponse {
  fileName: string;
  fileUrl: string;
  contentType: string;
  size: number;
}
