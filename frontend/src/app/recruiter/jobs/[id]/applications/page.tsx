import ApplicationsClient from "./ApplicationsClient";

// Trang hồ sơ ứng viên cần đọc params ở runtime nên cho phép điều hướng chờ dữ liệu.
export const instant = false;

export default function RecruiterJobApplicationsPage() {
  return <ApplicationsClient />;
}
