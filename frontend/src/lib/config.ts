/**
 * NƠI CẤU HÌNH TẬP TRUNG DUY NHẤT CHO TOÀN BỘ FRONTEND.
 * 
 * Khi muốn đổi Backend (sang localhost, VPS khác, hay domain riêng):
 * -> Bạn CHỈ CẦN sửa 1 nơi duy nhất:
 *    Cách 1: Sửa file frontend/.env.local (NEXT_PUBLIC_API_URL=...)
 *    Cách 2: Hoặc sửa dòng URL mặc định bên dưới.
 */
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.findworkvn.viuphuthien.id.vn/api";
