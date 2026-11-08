// Dữ liệu thống kê trả về từ GET /api/admin/dashboard/stats
export interface AdminDashboardStats {
  totalUsers: number;
  totalCandidates: number;
  totalRecruiters: number;
  totalCompanies: number;
  totalJobs: number;
  totalActiveJobs: number;
  totalClosedJobs: number;
  totalApplications: number;
  totalPendingApplications: number;
  totalBannedUsers: number;
}

// Thống kê công cụ AI trả về từ GET /api/admin/ai-tools/stats
export interface AdminAiToolUsage {
  tool: string;
  count: number;
}

export interface AdminAiStats {
  totalResults: number;
  resultsLast7Days: number;
  distinctUsers: number;
  tools: AdminAiToolUsage[];
}

// Một kết quả AI gần đây trả về từ GET /api/admin/ai-tools/recent
export interface AdminAiResultItem {
  id: string;
  tool: string;
  title: string;
  score: number | null;
  userEmail: string | null;
  userName: string | null;
  createdAt: string;
}
