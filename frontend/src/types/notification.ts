export type NotificationType =
  | "INTERVIEW_SCHEDULED"
  | "INTERVIEW_UPDATED"
  | "INTERVIEW_CANCELLED"
  | "INTERVIEW_COMPLETED"
  | "APPLICATION_RECEIVED"
  | "APPLICATION_STATUS_CHANGED"
  | "COMPANY_CLAIM_SUBMITTED"
  | "COMPANY_CLAIM_APPROVED"
  | "COMPANY_CLAIM_REJECTED"
  | "COMPANY_VERIFIED"
  | "JOB_STATUS_CHANGED"
  | "SYSTEM";

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  targetUrl?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationListResponse {
  items: NotificationItem[];
  unreadCount: number;
  totalElements: number;
  totalPages: number;
  page: number;
}
