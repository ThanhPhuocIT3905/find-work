import {
  Award,
  BookOpen,
  Briefcase,
  Compass,
  MessagesSquare,
  Wallet,
  type LucideIcon,
} from "lucide-react";

/**
 * Hình ảnh đại diện cho từng nhóm bài viết trong cẩm nang.
 * Dùng gradient + icon thay cho ảnh thật để giao diện luôn gọn và tải nhanh.
 */
interface GuideVisual {
  icon: LucideIcon;
  gradient: string;
}

const VISUALS: Record<string, GuideVisual> = {
  "Hồ sơ & CV": {
    icon: BookOpen,
    gradient: "from-[#0b5fc0] to-[#2f8bd6]",
  },
  "Phỏng vấn": {
    icon: MessagesSquare,
    gradient: "from-[#124a9c] to-[#2f74c8]",
  },
  "Định hướng nghề nghiệp": {
    icon: Compass,
    gradient: "from-[#0a6b7a] to-[#2fa3ad]",
  },
  "Lương & Phúc lợi": {
    icon: Wallet,
    gradient: "from-[#8a5a00] to-[#d99b1c]",
  },
  "Ngành IT": {
    icon: Briefcase,
    gradient: "from-[#3b2d8f] to-[#6b5bd6]",
  },
  "Kỹ năng": {
    icon: Award,
    gradient: "from-[#8a2d4a] to-[#cf5a7c]",
  },
};

const FALLBACK: GuideVisual = {
  icon: BookOpen,
  gradient: "from-[#0b5fc0] to-[#2f8bd6]",
};

export function guideVisual(category: string): GuideVisual {
  return VISUALS[category] ?? FALLBACK;
}
