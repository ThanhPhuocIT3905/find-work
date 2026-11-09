import { EmployerShell } from "@/components/recruiter/EmployerShell";

// Khu vực nhà tuyển dụng dùng dữ liệu phía client (react-query) nên cho phép điều hướng chờ tải.
export const instant = false;

export default function RecruiterLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <EmployerShell>{children}</EmployerShell>;
}
