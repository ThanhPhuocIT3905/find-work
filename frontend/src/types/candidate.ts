export interface SeekerProfile {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  title: string;
  bio: string;
  resumeUrl: string;
  skills: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SeekerProfileRequest {
  fullName: string;
  phone: string;
  title: string;
  bio: string;
  resumeUrl: string;
  skills: string[];
}

export interface FileUploadResponse {
  fileName: string;
  fileUrl: string;
  contentType: string;
  size: number;
}
