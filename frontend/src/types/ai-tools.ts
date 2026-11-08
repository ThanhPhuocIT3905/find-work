// Kiểu dữ liệu cho 8 công cụ AI, khớp với AiToolRequests/AiToolResponses ở backend.

// ---------------------------------------------------------------- Request

export interface StartInterviewRequest {
  position: string;
  industry?: string;
  level?: string;
  interviewType?: string;
  difficulty?: string;
  language?: "vi" | "en";
  jobId?: string;
  questionCount?: number;
}

export interface EvaluateAnswerRequest {
  sessionId?: string;
  question?: string;
  answer: string;
  position?: string;
  language?: "vi" | "en";
}

export interface InterviewSummaryRequest {
  sessionId?: string;
  position?: string;
  language?: "vi" | "en";
  items: { question?: string; answer?: string; score?: number }[];
}

export interface SkillGapRequest {
  targetPosition: string;
  cvId?: string;
  jobId?: string;
  jobDescription?: string;
  skills?: string[];
  language?: "vi" | "en";
}

export interface CareerAdvisorRequest {
  education?: string;
  major?: string;
  currentRole?: string;
  experienceYears?: number;
  skills?: string[];
  interests?: string[];
  workEnvironment?: string;
  expectedSalary?: number;
  location?: string;
  workMode?: string;
  language?: "vi" | "en";
}

export interface LearningRoadmapRequest {
  targetPosition: string;
  currentLevel?: string;
  currentSkills?: string[];
  missingSkills?: string[];
  hoursPerWeek?: number;
  targetWeeks?: number;
  language?: "vi" | "en";
}

export interface JobDescriptionRequest {
  title: string;
  companyName?: string;
  department?: string;
  quantity?: number;
  salaryMin?: number;
  salaryMax?: number;
  negotiable?: boolean;
  location?: string;
  workMode?: string;
  experience?: string;
  education?: string;
  skills?: string[];
  benefits?: string;
  level?: string;
  tone?: string;
  language?: "vi" | "en";
}

export interface CandidateScreeningRequest {
  jobId: string;
  language?: "vi" | "en";
}

export interface TalentSearchRequest {
  query: string;
  language?: "vi" | "en";
}

export interface InterviewQuestionsRequest {
  jobId?: string;
  position?: string;
  level?: string;
  questionCount?: number;
  types?: string[];
  focusSkills?: string[];
  language?: "vi" | "en";
}

// --------------------------------------------------------------- Response

export interface InterviewQuestion {
  id: string;
  question: string;
  intent: string;
  suggestedAnswer: string;
  category: string;
}

export interface InterviewSession {
  sessionId: string | null;
  position: string;
  language: string;
  questions: InterviewQuestion[];
  provider: string;
}

export interface InterviewEvaluation {
  score: number;
  strengths: string[];
  improvements: string[];
  suggestion: string;
  modelAnswer: string;
  provider: string;
}

export interface ImprovementAnswer {
  question: string;
  betterAnswer: string;
}

export interface InterviewSummary {
  overallScore: number;
  contentScore: number;
  communicationScore: number;
  problemSolvingScore: number;
  fitScore: number;
  strengths: string[];
  weaknesses: string[];
  improvementAnswers: ImprovementAnswer[];
  reviewTopics: string[];
  summary: string;
  provider: string;
}

export interface SkillItem {
  name: string;
  currentLevel: number;
  requiredLevel: number;
  status: "met" | "improve" | "missing" | string;
  evidence: string;
  note: string;
}

export interface SkillGapResult {
  id: string | null;
  score: number;
  level: string;
  targetPosition: string;
  skills: SkillItem[];
  missing: string[];
  strengths: string[];
  suggestions: string[];
  summary: string;
  provider: string;
}

export interface MarketJob {
  id: string;
  title: string;
  company: string;
  salaryMin: number | null;
  salaryMax: number | null;
}

export interface MarketInfo {
  jobCount: number;
  salaryMin: number | null;
  salaryMax: number | null;
  sampleJobs: MarketJob[];
}

export interface CareerRole {
  title: string;
  fit: number;
  requiredSkills: string[];
  matchedSkills: string[];
  missingSkills: string[];
  reason: string;
  competition: string;
  dailyWork: string;
  market: MarketInfo;
}

export interface CareerAdvisorResult {
  id: string | null;
  roles: CareerRole[];
  strengths: string[];
  weaknesses: string[];
  summary: string;
  provider: string;
}

export interface RoadmapPhase {
  title: string;
  weeks: number;
  focus: string;
  topics: string[];
  outcome: string;
}

export interface LearningResource {
  name: string;
  platform: string;
}

export interface LearningRoadmapResult {
  id: string | null;
  title: string;
  totalWeeks: number;
  phases: RoadmapPhase[];
  resources: LearningResource[];
  tips: string[];
  provider: string;
}

export interface JobDescriptionSections {
  introduction: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  benefits: string[];
  workingTime: string;
  applicationProcess: string;
}

export interface JobDescriptionResult {
  id: string | null;
  title: string;
  sections: JobDescriptionSections;
  qualityWarnings: string[];
  provider: string;
}

export interface ScreeningCandidate {
  applicationId: string;
  candidateId: string;
  name: string;
  email: string;
  applicationStatus: string;
  appliedAt: string;
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  experienceSummary: string;
  reason: string;
  unverified: string[];
}

export interface CandidateScreeningResult {
  id: string | null;
  jobId: string;
  jobTitle: string;
  candidates: ScreeningCandidate[];
  summary: string;
  provider: string;
}

export interface TalentCandidate {
  candidateId: string;
  name: string;
  title: string;
  skills: string[];
  location: string;
  experienceYears: number | null;
  score: number;
  matchedSkills: string[];
  reason: string;
}

export interface TalentSearchCriteria {
  skills: string[];
  location: string;
  keywords: string[];
}

export interface TalentSearchResult {
  id: string | null;
  criteria: TalentSearchCriteria;
  candidates: TalentCandidate[];
  summary: string;
  provider: string;
}

export interface QuestionItem {
  question: string;
  purpose: string;
  goodAnswer: string;
  redFlags: string[];
  scoring: string;
  followUp: string;
}

export interface QuestionGroup {
  type: string;
  questions: QuestionItem[];
}

export interface InterviewQuestionSet {
  id: string | null;
  title: string;
  groups: QuestionGroup[];
  criteria: string[];
  provider: string;
}

export interface AiHistoryItem {
  id: string;
  tool: string;
  title: string;
  score: number | null;
  createdAt: string;
}

export interface AiHistoryDetail extends AiHistoryItem {
  payload: string;
}

export const AI_TOOL_LABELS: Record<string, string> = {
  INTERVIEW_COACH: "Luyện phỏng vấn",
  INTERVIEW_COACH_SUMMARY: "Kết quả phỏng vấn",
  SKILL_GAP: "Phân tích kỹ năng",
  CAREER_ADVISOR: "Định hướng nghề nghiệp",
  LEARNING_ROADMAP: "Lộ trình học",
  JOB_DESCRIPTION: "Tin tuyển dụng",
  CANDIDATE_SCREENING: "Sàng lọc ứng viên",
  TALENT_SEARCH: "Tìm ứng viên",
  INTERVIEW_QUESTIONS: "Bộ câu hỏi phỏng vấn",
};
