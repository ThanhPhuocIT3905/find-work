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
  Phone,
  Mail,
  Users,
  CalendarDays,
  HeartHandshake,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  Landmark,
} from "lucide-react";

type FieldErrors = Partial<
  Record<
    | "name"
    | "website"
    | "location"
    | "description"
    | "industry"
    | "taxCode"
    | "phone"
    | "email"
    | "companySize"
    | "foundedYear"
    | "culture"
    | "benefits",
    string
  >
>;

const URL_PATTERN = /^https?:\/\/.+/i;

const COMPANY_SIZE_OPTIONS = [
  "1-10 nhân viên",
  "11-50 nhân viên",
  "51-200 nhân viên",
  "201-500 nhân viên",
  "501-1000 nhân viên",
  "Trên 1000 nhân viên",
];

function RecruiterCompanyForm({
  initialCompany,
}: {
  initialCompany: CompanyResponse | null;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(initialCompany?.name || "");
  const [logoUrl, setLogoUrl] = useState(initialCompany?.logoUrl || "");
  const [bannerUrl, setBannerUrl] = useState(initialCompany?.bannerUrl || "");
  const [website, setWebsite] = useState(initialCompany?.website || "");
  const [location, setLocation] = useState(initialCompany?.location || "");
  const [industry, setIndustry] = useState(initialCompany?.industry || "");
  const [taxCode, setTaxCode] = useState(initialCompany?.taxCode || "");
  const [phone, setPhone] = useState(initialCompany?.phone || "");
  const [email, setEmail] = useState(initialCompany?.email || "");
  const [companySize, setCompanySize] = useState(
    initialCompany?.companySize || "",
  );
  const [foundedYear, setFoundedYear] = useState(
    initialCompany?.foundedYear ? String(initialCompany.foundedYear) : "",
  );
  const [description, setDescription] = useState(
    initialCompany?.description || "",
  );
  const [culture, setCulture] = useState(initialCompany?.culture || "");
  const [benefits, setBenefits] = useState(initialCompany?.benefits || "");
  const [isUploading, setIsUploading] = useState(false);
  const [isBannerUploading, setIsBannerUploading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const company = initialCompany;
  const isEditing = !!company;

  const uploadImage = async (
    file: File,
    folder: "logos" | "banners",
  ): Promise<string | null> => {
    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng tải lên tệp hình ảnh (PNG, JPG, WEBP).");
      return null;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Kích thước ảnh tối đa là 5MB.");
      return null;
    }
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post<FileUploadResponse>(
      `/storage/upload?folder=${folder}`,
      formData,
    );
    return res.data.fileUrl;
  };

  const handleLogoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const url = await uploadImage(file, "logos");
      if (url) {
        setLogoUrl(url);
        toast.success("Tải logo thành công! Nhớ lưu hồ sơ công ty.");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Không thể tải logo lên máy chủ."));
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleBannerUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsBannerUploading(true);
    try {
      const url = await uploadImage(file, "banners");
      if (url) {
        setBannerUrl(url);
        toast.success("Tải ảnh bìa thành công! Nhớ lưu hồ sơ công ty.");
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Không thể tải ảnh bìa lên máy chủ."),
      );
    } finally {
      setIsBannerUploading(false);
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
    else if (payload.name.trim().length > 150)
      next.name = "Tên công ty tối đa 150 ký tự.";

    if (payload.website && !URL_PATTERN.test(payload.website.trim())) {
      next.website = "Website phải bắt đầu bằng http:// hoặc https://.";
    } else if ((payload.website?.length ?? 0) > 255) {
      next.website = "Website tối đa 255 ký tự.";
    }

    if ((payload.location?.length ?? 0) > 150) {
      next.location = "Địa điểm tối đa 150 ký tự.";
    }
    if ((payload.industry?.length ?? 0) > 150) {
      next.industry = "Lĩnh vực hoạt động tối đa 150 ký tự.";
    }
    if (payload.taxCode && !/^[0-9][0-9\s-]{8,19}$/.test(payload.taxCode.trim())) {
      next.taxCode = "Mã số thuế chỉ gồm chữ số, dấu gạch ngang (10-20 ký tự).";
    }
    if (payload.phone && !/^[0-9+().\-\s]{8,20}$/.test(payload.phone.trim())) {
      next.phone = "Số điện thoại không hợp lệ (8-20 ký tự).";
    }
    if (
      payload.email &&
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.email.trim())
    ) {
      next.email = "Email công ty không hợp lệ.";
    }
    if ((payload.companySize?.length ?? 0) > 50) {
      next.companySize = "Quy mô nhân sự tối đa 50 ký tự.";
    }
    if (payload.foundedYear) {
      const currentYear = new Date().getFullYear();
      if (payload.foundedYear < 1900 || payload.foundedYear > currentYear) {
        next.foundedYear = `Năm thành lập phải từ 1900 đến ${currentYear}.`;
      }
    }
    if ((payload.description?.length ?? 0) > 5000) {
      next.description = "Giới thiệu công ty tối đa 5000 ký tự.";
    }
    if ((payload.culture?.length ?? 0) > 5000) {
      next.culture = "Văn hóa công ty tối đa 5000 ký tự.";
    }
    if ((payload.benefits?.length ?? 0) > 5000) {
      next.benefits = "Phúc lợi tối đa 5000 ký tự.";
    }
    return next;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsedYear = foundedYear.trim()
      ? Number(foundedYear.trim())
      : undefined;
    const payload: CompanyRequest = {
      name: name.trim(),
      logoUrl: logoUrl.trim() || undefined,
      bannerUrl: bannerUrl.trim() || undefined,
      website: website.trim() || undefined,
      location: location.trim() || undefined,
      industry: industry.trim() || undefined,
      taxCode: taxCode.trim() || undefined,
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      companySize: companySize.trim() || undefined,
      foundedYear: Number.isFinite(parsedYear) ? parsedYear : undefined,
      description: description.trim() || undefined,
      culture: culture.trim() || undefined,
      benefits: benefits.trim() || undefined,
    };
    const nextErrors = validate(payload);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Vui lòng kiểm tra lại các trường được đánh dấu.");
      return;
    }
    updateCompanyMutation.mutate(payload);
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-strong">
          <Building2 className="h-3.5 w-3.5" />
          Nhà tuyển dụng
        </span>
        <h2 className="mt-3 text-xl font-bold tracking-tight text-ink sm:text-2xl">
          Hồ sơ doanh nghiệp
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
          Thiết lập thương hiệu tuyển dụng của bạn để thu hút các ứng viên tiềm
          năng nhất.
        </p>
      </div>

      {!isEditing && (
        <div className="flex flex-col gap-3 rounded-2xl border border-brand/20 bg-brand-soft p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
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
          <section className="space-y-6 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
            {/* Logo */}
            <div>
              <label className="mb-2 block text-sm font-medium text-ink-soft">
                Logo công ty
              </label>
              <input
                type="file"
                ref={logoInputRef}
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
                    onClick={() => logoInputRef.current?.click()}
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

            {/* Banner */}
            <div>
              <label className="mb-2 block text-sm font-medium text-ink-soft">
                Ảnh bìa thương hiệu
                <span className="ml-1 text-[11px] font-normal text-muted">
                  (không bắt buộc)
                </span>
              </label>
              <input
                type="file"
                ref={bannerInputRef}
                onChange={handleBannerUpload}
                accept="image/*"
                className="hidden"
              />
              <div className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-line bg-canvas">
                {isBannerUploading ? (
                  <Loader2 className="h-6 w-6 animate-spin text-brand" />
                ) : bannerUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={bannerUrl}
                    alt="Ảnh bìa công ty"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="text-center">
                    <ImageIcon className="mx-auto h-7 w-7 text-line" />
                    <p className="mt-1 text-[11px] text-muted">
                      Ảnh bìa hiển thị trên trang công ty công khai
                    </p>
                  </div>
                )}
              </div>
              <div className="mt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => bannerInputRef.current?.click()}
                  disabled={isBannerUploading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-line disabled:opacity-60"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {bannerUrl ? "Thay đổi ảnh bìa" : "Tải lên ảnh bìa"}
                </button>
                {bannerUrl && (
                  <button
                    type="button"
                    onClick={() => setBannerUrl("")}
                    className="text-xs font-medium text-rose-600 hover:underline"
                  >
                    Xóa ảnh bìa
                  </button>
                )}
                <span className="text-[11px] text-muted">
                  Tỷ lệ gợi ý 16:9, tối đa 5MB
                </span>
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
                  maxLength={150}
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
                    maxLength={150}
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

              <div>
                <label
                  htmlFor="company-phone"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Số điện thoại liên hệ
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3.5 h-4 w-4 text-muted" />
                  <input
                    id="company-phone"
                    type="tel"
                    value={phone}
                    maxLength={20}
                    onChange={(event) => {
                      setPhone(event.target.value);
                      if (errors.phone)
                        setErrors((c) => ({ ...c, phone: undefined }));
                    }}
                    placeholder="024 1234 5678"
                    aria-invalid={!!errors.phone}
                    className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                      errors.phone
                        ? "border-rose-400 bg-rose-50/40"
                        : "border-line"
                    }`}
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="company-email"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Email tuyển dụng
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 h-4 w-4 text-muted" />
                  <input
                    id="company-email"
                    type="email"
                    value={email}
                    maxLength={150}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (errors.email)
                        setErrors((c) => ({ ...c, email: undefined }));
                    }}
                    placeholder="tuyendung@abc-tech.vn"
                    aria-invalid={!!errors.email}
                    className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                      errors.email
                        ? "border-rose-400 bg-rose-50/40"
                        : "border-line"
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="company-size"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Quy mô nhân sự
                </label>
                <div className="relative">
                  <Users className="absolute left-3 top-3.5 h-4 w-4 text-muted" />
                  <select
                    id="company-size"
                    value={companySize}
                    onChange={(event) => {
                      setCompanySize(event.target.value);
                      if (errors.companySize)
                        setErrors((c) => ({ ...c, companySize: undefined }));
                    }}
                    className="w-full appearance-none rounded-lg border border-line py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none"
                  >
                    <option value="">Chọn quy mô</option>
                    {COMPANY_SIZE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.companySize && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.companySize}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="company-founded-year"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Năm thành lập
                </label>
                <div className="relative">
                  <CalendarDays className="absolute left-3 top-3.5 h-4 w-4 text-muted" />
                  <input
                    id="company-founded-year"
                    type="number"
                    inputMode="numeric"
                    min={1900}
                    max={new Date().getFullYear()}
                    value={foundedYear}
                    onChange={(event) => {
                      setFoundedYear(event.target.value);
                      if (errors.foundedYear)
                        setErrors((c) => ({ ...c, foundedYear: undefined }));
                    }}
                    placeholder="2015"
                    aria-invalid={!!errors.foundedYear}
                    className={`w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                      errors.foundedYear
                        ? "border-rose-400 bg-rose-50/40"
                        : "border-line"
                    }`}
                  />
                </div>
                {errors.foundedYear && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.foundedYear}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="company-description"
                  className="mb-1 block text-sm font-medium text-ink-soft"
                >
                  Giới thiệu về công ty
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
                  placeholder="Giới thiệu quy mô, sứ mệnh, sản phẩm/dịch vụ chính..."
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

              <div className="sm:col-span-2">
                <label
                  htmlFor="company-culture"
                  className="mb-1 flex items-center gap-1.5 text-sm font-medium text-ink-soft"
                >
                  <HeartHandshake className="h-4 w-4 text-brand" />
                  Văn hóa doanh nghiệp
                </label>
                <textarea
                  id="company-culture"
                  rows={4}
                  value={culture}
                  maxLength={5000}
                  onChange={(event) => {
                    setCulture(event.target.value);
                    if (errors.culture)
                      setErrors((c) => ({ ...c, culture: undefined }));
                  }}
                  placeholder="Giá trị cốt lõi, phong cách làm việc, môi trường đội nhóm..."
                  aria-invalid={!!errors.culture}
                  className={`w-full resize-y rounded-lg border px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                    errors.culture
                      ? "border-rose-400 bg-rose-50/40"
                      : "border-line"
                  }`}
                />
                <div className="mt-1 flex items-center justify-between">
                  {errors.culture ? (
                    <p className="text-xs font-medium text-rose-600">
                      {errors.culture}
                    </p>
                  ) : (
                    <span className="text-[11px] text-muted">
                      Giúp ứng viên hiểu môi trường làm việc trước khi ứng tuyển.
                    </span>
                  )}
                  <span className="text-[11px] text-muted">
                    {culture.length}/5000
                  </span>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="company-benefits"
                  className="mb-1 flex items-center gap-1.5 text-sm font-medium text-ink-soft"
                >
                  <Sparkles className="h-4 w-4 text-brand" />
                  Phúc lợi nổi bật
                </label>
                <textarea
                  id="company-benefits"
                  rows={4}
                  value={benefits}
                  maxLength={5000}
                  onChange={(event) => {
                    setBenefits(event.target.value);
                    if (errors.benefits)
                      setErrors((c) => ({ ...c, benefits: undefined }));
                  }}
                  placeholder="Ví dụ: Bảo hiểm sức khỏe, thưởng KPI, làm hybrid, ngân sách học tập..."
                  aria-invalid={!!errors.benefits}
                  className={`w-full resize-y rounded-lg border px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand/20 focus:outline-none ${
                    errors.benefits
                      ? "border-rose-400 bg-rose-50/40"
                      : "border-line"
                  }`}
                />
                <div className="mt-1 flex items-center justify-between">
                  {errors.benefits ? (
                    <p className="text-xs font-medium text-rose-600">
                      {errors.benefits}
                    </p>
                  ) : (
                    <span className="text-[11px] text-muted">
                      Mỗi dòng một phúc lợi để dễ đọc hơn.
                    </span>
                  )}
                  <span className="text-[11px] text-muted">
                    {benefits.length}/5000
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
              disabled={
                updateCompanyMutation.isPending ||
                isUploading ||
                isBannerUploading
              }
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
          <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h2 className="text-sm font-bold text-ink">
              Xem trước thương hiệu
            </h2>
            {bannerUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={bannerUrl}
                alt="Ảnh bìa công ty"
                className="mt-3 h-24 w-full rounded-xl object-cover"
              />
            )}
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

            {(companySize || foundedYear) && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {companySize && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2 py-0.5 text-[10px] font-semibold text-ink-soft ring-1 ring-line">
                    <Users className="h-3 w-3" /> {companySize}
                  </span>
                )}
                {foundedYear && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2 py-0.5 text-[10px] font-semibold text-ink-soft ring-1 ring-line">
                    <Landmark className="h-3 w-3" /> Thành lập {foundedYear}
                  </span>
                )}
              </div>
            )}

            <p className="mt-3 line-clamp-4 text-xs leading-relaxed text-ink-soft">
              {description ||
                "Giới thiệu ngắn gọn về công ty và môi trường làm việc sẽ hiển thị tại đây."}
            </p>
            {(phone || email) && (
              <div className="mt-3 space-y-1 text-[11px] text-muted">
                {phone && (
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3 w-3" /> {phone}
                  </p>
                )}
                {email && (
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail className="h-3 w-3" /> {email}
                  </p>
                )}
              </div>
            )}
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

          {/* Verification status */}
          <div
            className={`rounded-2xl border p-5 ${
              company?.verified
                ? "border-emerald-100 bg-emerald-50/60"
                : "border-amber-100 bg-amber-50/60"
            }`}
          >
            <h3
              className={`flex items-center gap-2 text-sm font-bold ${
                company?.verified ? "text-emerald-900" : "text-amber-900"
              }`}
            >
              {company?.verified ? (
                <ShieldCheck className="h-4 w-4" />
              ) : (
                <ShieldAlert className="h-4 w-4" />
              )}
              {company?.verified
                ? "Doanh nghiệp đã xác minh"
                : "Chưa xác minh doanh nghiệp"}
            </h3>
            <p
              className={`mt-1.5 text-xs leading-relaxed ${
                company?.verified ? "text-emerald-800" : "text-amber-800"
              }`}
            >
              {company?.verified
                ? "Hồ sơ công ty đã được đội ngũ FindWork xác minh. Huy hiệu xác minh giúp tăng độ tin cậy với ứng viên."
                : company?.verificationNote ||
                  "Cung cấp đầy đủ mã số thuế, website và thông tin liên hệ để được xem xét xác minh."}
            </p>
          </div>

          {isEditing ? (
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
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
            <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-5">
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
