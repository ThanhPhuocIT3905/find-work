"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { ChangePasswordCard } from "@/components/auth/ChangePasswordCard";
import { CompanyResponse, CompanyRequest } from "@/types/company";
import { FileUploadResponse } from "@/types/candidate";
import { getApiErrorMessage } from "@/lib/api-error";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { toast } from "sonner";
import {
  Building2,
  Globe,
  MapPin,
  Upload,
  Loader2,
  Image as ImageIcon,
  CheckCircle2,
  ExternalLink,
  Lightbulb,
  ArrowRight,
  Factory,
  FileText,
} from "lucide-react";

type FieldErrors = Partial<
  Record<
    "name" | "website" | "location" | "description" | "industry" | "taxCode",
    string
  >
>;

const URL_PATTERN = /^https?:\/\/.+/i;

function RecruiterCompanyForm({
  initialCompany,
}: {
  initialCompany: CompanyResponse | null;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(initialCompany?.name || "");
  const [logoUrl, setLogoUrl] = useState(initialCompany?.logoUrl || "");
  const [website, setWebsite] = useState(initialCompany?.website || "");
  const [location, setLocation] = useState(initialCompany?.location || "");
  const [industry, setIndustry] = useState(initialCompany?.industry || "");
  const [taxCode, setTaxCode] = useState(initialCompany?.taxCode || "");
  const [description, setDescription] = useState(
    initialCompany?.description || "",
  );
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const company = initialCompany;

  const handleLogoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng tải lên tệp hình ảnh (PNG, JPG, WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Kích thước ảnh tối đa là 5MB.");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post<FileUploadResponse>(
        "/storage/upload?folder=logos",
        formData,
      );
      setLogoUrl(res.data.fileUrl);
      toast.success("Tải logo thành công! Nhớ lưu hồ sơ công ty.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Không thể tải logo lên máy chủ."));
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const updateCompanyMutation = useMutation({
    mutationFn: async (payload: CompanyRequest) => {
      const res = await api.post<CompanyResponse>(
        "/recruiter/company",
        payload,
      );
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(
        company
          ? "Đã cập nhật hồ sơ công ty."
          : "Đã tạo hồ sơ công ty thành công!",
      );
      queryClient.setQueryData(["recruiter-company", user?.id], data);
      queryClient.invalidateQueries({ queryKey: ["recruiter-company"] });
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể lưu thông tin công ty."),
      );
    },
  });

  const validate = (payload: CompanyRequest): FieldErrors => {
    const next: FieldErrors = {};
    if (!payload.name.trim()) next.name = "Tên công ty không được để trống.";
    else if (payload.name.trim().length > 200)
      next.name = "Tên công ty tối đa 200 ký tự.";

    if (payload.website && !URL_PATTERN.test(payload.website.trim())) {
      next.website = "Website phải bắt đầu bằng http:// hoặc https://.";
    } else if ((payload.website?.length ?? 0) > 255) {
      next.website = "Website tối đa 255 ký tự.";
    }

    if ((payload.location?.length ?? 0) > 200) {
      next.location = "Địa điểm tối đa 200 ký tự.";
    }
    if ((payload.industry?.length ?? 0) > 150) {
      next.industry = "Lĩnh vực hoạt động tối đa 150 ký tự.";
    }
    if (payload.taxCode && !/^[0-9][0-9\s-]{8,19}$/.test(payload.taxCode.trim())) {
      next.taxCode = "Mã số thuế chỉ gồm chữ số, dấu gạch ngang (10-20 ký tự).";
    }
    if ((payload.description?.length ?? 0) > 5000) {
      next.description = "Giới thiệu công ty tối đa 5000 ký tự.";
    }
    return next;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const payload: CompanyRequest = {
      name: name.trim(),
      logoUrl: logoUrl.trim() || undefined,
      website: website.trim() || undefined,
      location: location.trim() || undefined,
      industry: industry.trim() || undefined,
      taxCode: taxCode.trim() || undefined,
      description: description.trim() || undefined,
    };
    const nextErrors = validate(payload);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Vui lòng kiểm tra lại các trường được đánh dấu.");
      return;
    }
    updateCompanyMutation.mutate(payload);
  };

  const isEditing = !!company;

  return (
    <div className="cl-container py-6">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-strong">
          <Building2 className="h-3.5 w-3.5" />
          Nhà tuyển dụng
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Hồ sơ doanh nghiệp
        </h1>
        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted sm:text-sm">
          Thiết lập thương hiệu tuyển dụng của bạn để thu hút các ứng viên tiềm
          năng nhất.
        </p>
      </div>

      {!isEditing && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-brand/20 bg-brand-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
              2
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                Bước 2/2 · Thiết lập hồ sơ doanh nghiệp
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                Tài khoản nhà tuyển dụng đã sẵn sàng. Hoàn tất thông tin công ty
                để có thể đăng tin và thu hút ứng viên.
              </p>
            </div>
          </div>
          <span className="shrink-0 pl-12 text-xs font-semibold text-brand-strong sm:pl-0">
            Chỉ mất khoảng 2 phút
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-2">
          <section className="space-y-6 rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 sm:p-6">
            {/* Logo */}
            <div>
              <label className="mb-2 block text-sm font-medium text-ink-soft">
                Logo công ty
              </label>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleLogoUpload}
                accept="image/*"
                className="hidden"
              />
              <div className="flex items-center gap-5">
                <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-line bg-canvas">
                  {isUploading ? (
                    <Loader2 className="h-6 w-6 animate-spin text-brand" />
                  ) : logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoUrl}
                      alt="Logo công ty"
                      className="h-full w-full object-contain p-2"
                    />
                  ) : (
                    <ImageIcon className="h-8 w-8 text-line" />
                  )}
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-line disabled:opacity-60"
                  >
                    <Upload className="h-4 w-4" />
                    {logoUrl ? "Thay đổi logo" : "Tải lên logo"}
                  </button>
                  <p className="mt-1.5 text-xs text-muted">
                    PNG, JPG, WEBP tối đa 5MB
                  </p>
                  {logoUrl && (
                    <button
                      type="button"
                      onClick={() => setLogoUrl("")}
                      className="mt-1 text-xs font-medium text-rose-600 hover:underline"
                    >
                      Xóa logo
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="company-name"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Tên công ty / Doanh nghiệp{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  id="company-name"
                  type="text"
                  value={name}
                  maxLength={200}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (errors.name)
                      setErrors((c) => ({ ...c, name: undefined }));
                  }}
                  placeholder="Ví dụ: Công ty Cổ phần Công nghệ ABC"
                  aria-invalid={!!errors.name}
                  className={`w-full rounded-lg border px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                    errors.name
                      ? "border-rose-400 bg-rose-50/40"
                      : "border-line"
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="company-website"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Trang web (Website)
                </label>
                <div className="relative">
                  <Globe className="absolute left-3 top-3.5 h-4 w-4 text-muted" />
                  <input
                    id="company-website"
                    type="url"
                    value={website}
                    maxLength={255}
                    onChange={(event) => {
                      setWebsite(event.target.value);
                      if (errors.website)
                        setErrors((c) => ({ ...c, website: undefined }));
                    }}
                    placeholder="https://abc-tech.vn"
                    aria-invalid={!!errors.website}
                    className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                      errors.website
                        ? "border-rose-400 bg-rose-50/40"
                        : "border-line"
                    }`}
                  />
                </div>
                {errors.website && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.website}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="company-location"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Địa điểm trụ sở chính
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-muted" />
                  <input
                    id="company-location"
                    type="text"
                    value={location}
                    maxLength={200}
                    onChange={(event) => {
                      setLocation(event.target.value);
                      if (errors.location)
                        setErrors((c) => ({ ...c, location: undefined }));
                    }}
                    placeholder="Hà Nội, TP. Hồ Chí Minh..."
                    aria-invalid={!!errors.location}
                    className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                      errors.location
                        ? "border-rose-400 bg-rose-50/40"
                        : "border-line"
                    }`}
                  />
                </div>
                {errors.location && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.location}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="company-industry"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Lĩnh vực hoạt động
                </label>
                <div className="relative">
                  <Factory className="absolute left-3 top-3.5 h-4 w-4 text-muted" />
                  <input
                    id="company-industry"
                    type="text"
                    value={industry}
                    maxLength={150}
                    onChange={(event) => {
                      setIndustry(event.target.value);
                      if (errors.industry)
                        setErrors((c) => ({ ...c, industry: undefined }));
                    }}
                    placeholder="Ví dụ: Công nghệ thông tin, Xây dựng..."
                    aria-invalid={!!errors.industry}
                    className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                      errors.industry
                        ? "border-rose-400 bg-rose-50/40"
                        : "border-line"
                    }`}
                  />
                </div>
                {errors.industry && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.industry}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="company-tax-code"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Mã số thuế
                  <span className="ml-1 text-[11px] font-normal text-muted">
                    (không bắt buộc)
                  </span>
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3.5 h-4 w-4 text-muted" />
                  <input
                    id="company-tax-code"
                    type="text"
                    inputMode="numeric"
                    value={taxCode}
                    maxLength={20}
                    onChange={(event) => {
                      setTaxCode(event.target.value);
                      if (errors.taxCode)
                        setErrors((c) => ({ ...c, taxCode: undefined }));
                    }}
                    placeholder="0101234567"
                    aria-invalid={!!errors.taxCode}
                    className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                      errors.taxCode
                        ? "border-rose-400 bg-rose-50/40"
                        : "border-line"
                    }`}
                  />
                </div>
                {errors.taxCode && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.taxCode}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="company-description"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Giới thiệu về công ty &amp; môi trường làm việc
                </label>
                <textarea
                  id="company-description"
                  rows={5}
                  value={description}
                  maxLength={5000}
                  onChange={(event) => {
                    setDescription(event.target.value);
                    if (errors.description)
                      setErrors((c) => ({ ...c, description: undefined }));
                  }}
                  placeholder="Giới thiệu quy mô, sứ mệnh, phúc lợi nhân viên, môi trường văn hóa doanh nghiệp..."
                  aria-invalid={!!errors.description}
                  className={`w-full resize-y rounded-lg border px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                    errors.description
                      ? "border-rose-400 bg-rose-50/40"
                      : "border-line"
                  }`}
                />
                <div className="mt-1 flex items-center justify-between">
                  {errors.description ? (
                    <p className="text-xs font-medium text-rose-600">
                      {errors.description}
                    </p>
                  ) : (
                    <span className="text-[11px] text-muted">
                      Thông tin càng chi tiết càng giúp ứng viên tin tưởng.
                    </span>
                  )}
                  <span className="text-[11px] text-muted">
                    {description.length}/5000
                  </span>
                </div>
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse items-stretch justify-end gap-3 sm:flex-row sm:items-center">
            <Link
              href="/recruiter/jobs"
              className="rounded-lg border border-line px-5 py-2.5 text-center text-sm font-semibold text-ink-soft transition hover:bg-sky"
            >
              Quản lý tin tuyển dụng
            </Link>
            <button
              type="submit"
              disabled={updateCompanyMutation.isPending || isUploading}
              className="flex items-center justify-center gap-2 rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-70"
            >
              {updateCompanyMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              {isEditing ? "Lưu hồ sơ công ty" : "Tạo hồ sơ công ty"}
            </button>
          </div>
        </form>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 ">
            <h2 className="text-sm font-bold text-ink">
              Xem trước thương hiệu
            </h2>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-canvas">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt="Logo"
                    className="h-full w-full object-contain p-1.5"
                  />
                ) : (
                  <Building2 className="h-7 w-7 text-line" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">
                  {name || "Tên công ty của bạn"}
                </p>
                <p className="flex items-center gap-1 truncate text-xs text-muted">
                  <MapPin className="h-3 w-3" />
                  {location || "Chưa cập nhật địa điểm"}
                </p>
                {industry && (
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted">
                    <Factory className="h-3 w-3" />
                    {industry}
                  </p>
                )}
              </div>
            </div>
            <p className="mt-3 line-clamp-4 text-xs leading-relaxed text-ink-soft">
              {description ||
                "Giới thiệu ngắn gọn về công ty và môi trường làm việc sẽ hiển thị tại đây."}
            </p>
            {website && URL_PATTERN.test(website) && (
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
              >
                <Globe className="h-3.5 w-3.5" />
                Website công ty
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          {isEditing ? (
            <div className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                <CheckCircle2 className="h-4 w-4" />
                Hồ sơ đã được tạo
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-emerald-800">
                Bạn có thể đăng tin tuyển dụng ngay và ứng viên sẽ thấy thông
                tin công ty bên cạnh mỗi tin.
              </p>
              <Link
                href="/recruiter/jobs/create"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
              >
                Đăng tin tuyển dụng <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          ) : (
            <div className="rounded-lg border border-amber-100 bg-amber-50/60 p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-amber-900">
                <Lightbulb className="h-4 w-4" />
                Bạn cần tạo hồ sơ công ty
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-amber-800">
                Hồ sơ công ty là điều kiện bắt buộc để đăng tin tuyển dụng trên
                FindWork.
              </p>
            </div>
          )}

          <ChangePasswordCard />
        </aside>
      </div>
    </div>
  );
}

function RecruiterCompanyContent() {
  const { user } = useAuth();
  const companyQuery = useQuery<CompanyResponse | null>({
    queryKey: ["recruiter-company", user?.id],
    queryFn: async () => {
      try {
        const res = await api.get<CompanyResponse>("/recruiter/company");
        return res.data;
      } catch (error) {
        // 404 = chưa có hồ sơ công ty; các lỗi khác phải hiển thị cho người dùng
        if ((error as AxiosError)?.response?.status === 404) return null;
        throw error;
      }
    },
    enabled: !!user,
    retry: false,
  });

  if (companyQuery.isLoading) {
    return <LoadingState message="Đang tải hồ sơ doanh nghiệp..." />;
  }

  if (companyQuery.isError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <ErrorState
          title="Không thể tải hồ sơ công ty"
          message={getApiErrorMessage(
            companyQuery.error,
            "Vui lòng thử lại sau.",
          )}
          onRetry={() => companyQuery.refetch()}
        />
      </div>
    );
  }

  const company = companyQuery.data ?? null;

  return (
    <RecruiterCompanyForm key={company?.id ?? "new"} initialCompany={company} />
  );
}

export default function RecruiterCompanyPage() {
  return (
    <RoleGuard allow={["ROLE_RECRUITER"]}>
      <RecruiterCompanyContent />
    </RoleGuard>
  );
}
