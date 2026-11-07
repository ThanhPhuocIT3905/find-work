import EditJobClient from "./EditJobClient";

// Trang chỉnh sửa cần đọc params ở runtime nên cho phép điều hướng chờ dữ liệu.
export const instant = false;

export default function EditJobPage() {
  return <EditJobClient />;
}
