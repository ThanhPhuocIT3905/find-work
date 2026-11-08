/**
 * URL thân thiện cho việc làm / công ty.
 *
 * Dạng: /jobs/ke-toan-tong-hop-<uuid>
 * Phần slug giúp URL đọc được và tốt cho SEO; uuid ở cuối giữ nguyên định danh
 * để mọi API hiện có tiếp tục hoạt động (URL cũ chỉ có uuid vẫn truy cập được).
 */

const UUID_PATTERN =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function slugify(input: string, maxLength = 80): string {
  const slug = (input || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    // Cắt giữa từ có thể để lại dấu gạch cuối.
    .replace(/-+$/g, "");
  return slug;
}

/** Lấy uuid ở cuối tham số route (hỗ trợ cả URL cũ chỉ có uuid). */
export function idFromParam(param: string): string {
  const decoded = decodeURIComponent(param || "");
  const match = decoded.match(UUID_PATTERN);
  return match ? match[0] : decoded;
}

export function jobPath(job: { id: string; title?: string | null }): string {
  const slug = slugify(job.title ?? "", 90);
  return slug ? `/jobs/${slug}-${job.id}` : `/jobs/${job.id}`;
}

export function companyPath(company: {
  id: string;
  name?: string | null;
}): string {
  const slug = slugify(company.name ?? "", 90);
  return slug ? `/companies/${slug}-${company.id}` : `/companies/${company.id}`;
}

/** Dùng khi chỉ có id + tiêu đề rời (ví dụ đơn ứng tuyển đã lưu). */
export function jobPathFromTitle(
  id: string,
  title?: string | null,
): string {
  return jobPath({ id, title });
}

export function companyPathFromName(
  id: string,
  name?: string | null,
): string {
  return companyPath({ id, name });
}
