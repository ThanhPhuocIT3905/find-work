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
