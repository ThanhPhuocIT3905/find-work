export interface CvPersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  avatarUrl: string;
  linkedin: string;
  website: string;
  desiredPosition: string;
  summary: string;
}

export interface CvExperienceItem {
  id?: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  orderIndex?: number;
}

export interface CvEducationItem {
  id?: string;
  school: string;
  degree: string;
  major: string;
  startDate: string;
  endDate: string;
  description: string;
  orderIndex?: number;
}

export interface CvProjectItem {
  id?: string;
  name: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
  technologies: string;
  link: string;
  orderIndex?: number;
}

export type CvSkillCategory =
  | "technical"
  | "soft"
  | "certificate"
  | "award"
  | "activity"
  | "interest"
  | "reference";

export interface CvSkillItem {
  id?: string;
  name: string;
  level: string;
  category: CvSkillCategory;
  orderIndex?: number;
}

export interface CvDraft {
  name: string;
  templateCode: string;
  accentColor: string;
  fontFamily: string;
  targetPosition: string;
  targetCategory: string;
  language: string;
  personalInfo: CvPersonalInfo;
  experiences: CvExperienceItem[];
  educations: CvEducationItem[];
  projects: CvProjectItem[];
  skills: CvSkillItem[];
}

export interface Cv extends CvDraft {
  id: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface CvSummary {
  id: string;
  name: string;
  templateCode: string;
  accentColor: string;
  targetPosition?: string;
  status: string;
  experienceCount: number;
  skillCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CvTemplate {
  code: string;
  name: string;
  description: string;
  category: string;
  accentColor: string;
  orderIndex: number;
}

export interface CvVersion {
  id: string;
  name: string;
  snapshot?: string;
  createdAt: string;
}

export interface AiStatus {
  configured: boolean;
  primaryModel: string;
  lightModel: string;
}

/** Kết quả trích xuất nội dung từ file CV người dùng tải lên. */
export interface CvExtractResult {
  fileName: string;
  format: string;
  charCount: number;
  text: string;
}

export interface AiTextResponse {
  content: string;
  provider: string;
}

export interface CvAiAnalysis {
  score: number | null;
  strengths: string[];
  missingKeywords: string[];
  suggestions: string[];
  summary: string;
  provider: string;
}

export interface CvAiMatch {
  score: number | null;
  matchedSkills: string[];
  missingSkills: string[];
  summary: string;
  provider: string;
}
