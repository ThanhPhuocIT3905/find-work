import {
  Briefcase,
  Calculator,
  Code2,
  Factory,
  GraduationCap,
  HardHat,
  Headphones,
  Home,
  Megaphone,
  Palette,
  Plane,
  Scale,
  ShoppingBag,
  Stethoscope,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";

/**
 * Danh sách ngành nghề dùng chung cho bộ lọc, form đăng tin và trang chủ.
 * Tên phải khớp với backend (JobCategories.java).
 */
export const JOB_CATEGORIES: string[] = [
  "IT - Phần mềm",
  "Kinh doanh / Bán hàng",
  "Marketing / Truyền thông",
  "Kế toán / Tài chính",
  "Hành chính / Nhân sự",
  "Chăm sóc khách hàng",
  "Sản xuất / Kỹ thuật",
  "Xây dựng / Kiến trúc",
  "Du lịch / Nhà hàng / Khách sạn",
  "Giáo dục / Đào tạo",
  "Y tế / Dược phẩm",
  "Logistics / Vận tải",
  "Thiết kế / Sáng tạo",
  "Bất động sản",
  "Luật / Pháp lý",
  "Khác",
];

export interface CategoryMeta {
  name: string;
  icon: LucideIcon;
  color: string;
}

export const CATEGORY_META: CategoryMeta[] = [
  { name: "IT - Phần mềm", icon: Code2, color: "bg-blue-50 text-blue-600" },
  {
    name: "Kinh doanh / Bán hàng",
    icon: ShoppingBag,
    color: "bg-rose-50 text-rose-600",
  },
  {
    name: "Marketing / Truyền thông",
    icon: Megaphone,
    color: "bg-violet-50 text-violet-600",
  },
  {
    name: "Kế toán / Tài chính",
    icon: Calculator,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    name: "Hành chính / Nhân sự",
    icon: Users,
    color: "bg-amber-50 text-amber-600",
  },
  {
    name: "Chăm sóc khách hàng",
    icon: Headphones,
    color: "bg-cyan-50 text-cyan-600",
  },
  {
    name: "Sản xuất / Kỹ thuật",
    icon: Factory,
    color: "bg-orange-50 text-orange-600",
  },
  {
    name: "Xây dựng / Kiến trúc",
    icon: HardHat,
    color: "bg-yellow-50 text-yellow-700",
  },
  {
    name: "Du lịch / Nhà hàng / Khách sạn",
    icon: Plane,
    color: "bg-sky-50 text-sky-600",
  },
  {
    name: "Giáo dục / Đào tạo",
    icon: GraduationCap,
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    name: "Y tế / Dược phẩm",
    icon: Stethoscope,
    color: "bg-teal-50 text-teal-600",
  },
  {
    name: "Logistics / Vận tải",
    icon: Truck,
    color: "bg-slate-100 text-slate-600",
  },
  {
    name: "Thiết kế / Sáng tạo",
    icon: Palette,
    color: "bg-pink-50 text-pink-600",
  },
  { name: "Bất động sản", icon: Home, color: "bg-lime-50 text-lime-700" },
  { name: "Luật / Pháp lý", icon: Scale, color: "bg-stone-100 text-stone-600" },
  { name: "Khác", icon: Briefcase, color: "bg-slate-100 text-slate-600" },
];

export function getCategoryMeta(name: string): CategoryMeta {
  return (
    CATEGORY_META.find((item) => item.name === name) ??
    CATEGORY_META[CATEGORY_META.length - 1]
  );
}
