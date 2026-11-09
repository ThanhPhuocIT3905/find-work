import { AdminShell } from "@/components/admin/AdminShell";

// CÃ¡c trang admin dÃ¹ng dá»¯ liá»‡u phÃ­a client (react-query) nÃªn cho phÃ©p Ä‘iá»u hÆ°á»›ng chá» táº£i.

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}

