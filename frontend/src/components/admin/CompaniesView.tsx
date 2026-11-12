"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { Company, PageResponse } from "@/types/job";
import type { CompanyRequest } from "@/types/company";
import type { CompanyProfile } from "@/types/web-scrape";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate, initials } from "@/lib/format";
import { companyPath } from "@/lib/urls";
import { Pagination } from "@/components/ui/pagination";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { toast } from "sonner";
import {
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  Check,
  Clock,
  ExternalLink,
  Eye,
  Factory,
  FileText,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserPlus,
  UserRound,
  Users,
  Upload,
  X,
} from "lucide-react";

const PAGE_SIZE = 10;
const URL_PATTERN = /^https?:\/\/.+/i;

/** Cho phép nhập "congty.vn" thay vì bắt buộc gõ https://. */
function normalizeWebsiteInput(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return URL_PATTERN.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/**
 * Giới hạn độ dài theo đúng cột database để dữ liệu AI trả về không làm
 * hỏng thao tác lưu (ví dụ địa chỉ nhiều nhà máy dài hơn 150 ký tự).
 */
function limitText(value: string | null | undefined, max: number): string {
  if (!value) return "";
  const trimmed = value.trim();
  return trimmed.length > max ? trimmed.slice(0, max).trimEnd() : trimmed;
}

const SINGLE_EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

/**
 * Tách chuỗi có thể chứa 1 hoặc nhiều email (ngăn cách bằng dấu phẩy, chấm phẩy,
 * gạch ngang " - ", gạch chéo "/" hoặc khoảng trắng) thành danh sách các token.
 */
function splitEmailTokens(raw: string): string[] {
  if (!raw.trim()) return [];
  return Array.from(
    new Set(
      raw
        .trim()
        .split(/\s*(?:[,;|/]|\s+-\s+)\s*|\s+/)
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean),
    ),
  );
}

/**
 * Kiểm tra danh sách email: trả về chuỗi đã chuẩn hóa ("a@b.vn, c@d.vn")
 * hoặc thông báo lỗi chỉ rõ email nào không hợp lệ.
 */
function validateAndNormalizeEmails(raw: string): {
  normalized: string;
  validEmails: string[];
  invalidToken?: string;
} {
  const tokens = splitEmailTokens(raw);
  if (tokens.length === 0) {
    return { normalized: "", validEmails: [] };
  }
  const invalid = tokens.find((token) => !SINGLE_EMAIL_REGEX.test(token));
  if (invalid) {
    return {
      normalized: raw.trim(),
      validEmails: tokens.filter((t) => SINGLE_EMAIL_REGEX.test(t)),
      invalidToken: invalid,
    };
  }
  return {
    normalized: tokens.join(", "),
    validEmails: tokens,
  };
}

const COMPANY_SIZE_OPTIONS = [
  "1-10 nhân viên",
  "11-50 nhân viên",
  "51-200 nhân viên",
  "201-500 nhân viên",
  "501-1000 nhân viên",
  "Trên 1000 nhân viên",
];

type CompanyFilter = "" | "VERIFIED" | "UNVERIFIED" | "UNOWNED" | "OWNED";

const FILTER_TABS: { value: CompanyFilter; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "VERIFIED", label: "Đã xác minh" },
  { value: "UNVERIFIED", label: "Chưa xác minh" },
  { value: "UNOWNED", label: "Chưa có chủ sở hữu" },
  { value: "OWNED", label: "Đã có chủ sở hữu" },
];

interface CompanyClaim {
  companyId: string;
  companyName: string;
  companyLogoUrl?: string | null;
  companyWebsite?: string | null;
  requesterId: string;
  requesterEmail: string;
  requesterName: string;
  requestedAt: string;
  domainMatched: boolean;
}

interface RecruiterOption {
  id: string;
  email: string;
  fullName: string;
}

interface CompanyFormState {
  name: string;
  website: string;
  industry: string;
  taxCode: string;
  companySize: string;
  foundedYear: string;
  location: string;
  phone: string;
  email: string;
  logoUrl: string;
  bannerUrl: string;
  description: string;
  culture: string;
  benefits: string;
}

const EMPTY_FORM: CompanyFormState = {
  name: "",
  website: "",
  industry: "",
  taxCode: "",
  companySize: "",
  foundedYear: "",
  location: "",
  phone: "",
  email: "",
  logoUrl: "",
  bannerUrl: "",
  description: "",
  culture: "",
  benefits: "",
};

function companyToFormState(company?: Company | null): CompanyFormState {
  if (!company) return { ...EMPTY_FORM };
  return {
    name: company.name || "",
    website: company.website || "",
    industry: company.industry || "",
    taxCode: company.taxCode || "",
    companySize: company.companySize || "",
    foundedYear: company.foundedYear ? String(company.foundedYear) : "",
    location: company.location || "",
    phone: company.phone || "",
    email: company.email || "",
    logoUrl: company.logoUrl || "",
    bannerUrl: company.bannerUrl || "",
    description: company.description || "",
    culture: company.culture || "",
    benefits: company.benefits || "",
  };
}

export function CompaniesView() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState<CompanyFilter>("");
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");

  // Modal gán chủ sở hữu
  const [assignCompany, setAssignCompany] = useState<Company | null>(null);
  const [assignEmail, setAssignEmail] = useState("");

  // Modal thêm / chỉnh sửa công ty
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [formState, setFormState] = useState<CompanyFormState>(EMPTY_FORM);
  const [uploadingField, setUploadingField] = useState<"logos" | "banners" | null>(null);

  const handleUploadCompanyMedia = async (
    file: File | undefined,
    folder: "logos" | "banners",
  ) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Chỉ hỗ trợ tệp hình ảnh (PNG, JPG, WEBP, SVG).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Kích thước ảnh tối đa 10MB.");
      return;
    }
    setUploadingField(folder);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post<{ fileUrl: string }>(
        `/storage/upload?folder=${folder}`,
        formData,
      );
      setFormState((prev) => ({
        ...prev,
        [folder === "logos" ? "logoUrl" : "bannerUrl"]: res.data.fileUrl,
      }));
      toast.success(
        folder === "logos"
          ? "Đã tải Logo lên Cloudflare R2!"
          : "Đã tải Ảnh bìa lên Cloudflare R2!",
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Không thể tải ảnh lên Cloudflare R2."));
    } finally {
      setUploadingField(null);
    }
  };

  const companiesQuery = useQuery<PageResponse<Company>>({
    queryKey: ["admin-companies", keyword, filter, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (keyword) params.append("keyword", keyword);
      if (filter === "VERIFIED") params.append("verified", "true");
      if (filter === "UNVERIFIED") params.append("verified", "false");
      if (filter === "OWNED") params.append("hasOwner", "true");
      if (filter === "UNOWNED") params.append("hasOwner", "false");
      params.append("page", String(page));
      params.append("size", String(PAGE_SIZE));
      const res = await api.get<PageResponse<Company>>(
        `/admin/companies?${params.toString()}`,
      );
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  // Các yêu cầu nhận công ty đang chờ admin duyệt.
  const claimsQuery = useQuery<CompanyClaim[]>({
    queryKey: ["admin-company-claims"],
    queryFn: async () => {
      const res = await api.get<CompanyClaim[]>("/admin/companies/claims");
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  // Gợi ý tài khoản nhà tuyển dụng cho ô gán chủ sở hữu.
  const recruitersQuery = useQuery<PageResponse<RecruiterOption>>({
    queryKey: ["admin-recruiters"],
    queryFn: async () => {
      const res = await api.get<PageResponse<RecruiterOption>>(
        "/admin/users?role=ROLE_RECRUITER&size=200",
      );
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  const invalidateCompanyData = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-companies"] });
    queryClient.invalidateQueries({ queryKey: ["admin-company-claims"] });
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard-stats"] });
    queryClient.invalidateQueries({ queryKey: ["companies"] });
  };

  const assignOwnerMutation = useMutation({
    mutationFn: async () => {
      if (!assignCompany) throw new Error("Chưa chọn công ty.");
      const res = await api.post<Company>(
        `/admin/companies/${assignCompany.id}/owner`,
        { email: assignEmail.trim() },
      );
      return res.data;
    },
    onSuccess: (company) => {
      toast.success(
        `Đã gán "${company.name}" cho ${
          company.ownerEmail || assignEmail.trim()
        }.`,
      );
      setAssignCompany(null);
      setAssignEmail("");
      invalidateCompanyData();
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không gán được chủ sở hữu công ty."),
      );
    },
  });

  const toggleVerifyMutation = useMutation({
    mutationFn: async ({
      companyId,
      verified,
    }: {
      companyId: string;
      verified: boolean;
    }) => {
      const res = await api.patch<Company>(
        `/admin/companies/${companyId}/verify?verified=${verified}`,
      );
      return res.data;
    },
    onSuccess: (company) => {
      toast.success(
        company.verified
          ? `Đã xác minh doanh nghiệp "${company.name}".`
          : `Đã gỡ trạng thái xác minh của "${company.name}".`,
      );
      invalidateCompanyData();
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể cập nhật trạng thái xác minh."),
      );
    },
  });

  const saveCompanyMutation = useMutation({
    mutationFn: async () => {
      const name = formState.name.trim();
      if (!name) {
        throw new Error("Tên công ty không được để trống.");
      }
      const website = normalizeWebsiteInput(formState.website);
      const parsedYear = formState.foundedYear.trim()
        ? Number(formState.foundedYear.trim())
        : undefined;

      const emailCheck = validateAndNormalizeEmails(formState.email);
      if (emailCheck.invalidToken) {
        throw new Error(
          `Mục [Email doanh nghiệp]: Địa chỉ "${emailCheck.invalidToken}" không đúng định dạng email.`,
        );
      }

      const payload: CompanyRequest = {
        name: limitText(name, 150),
        website: limitText(website, 255) || undefined,
        industry: limitText(formState.industry, 150) || undefined,
        taxCode: formState.taxCode.trim() || undefined,
        companySize: limitText(formState.companySize, 50) || undefined,
        foundedYear:
          parsedYear && Number.isFinite(parsedYear) ? parsedYear : undefined,
        location: limitText(formState.location, 150) || undefined,
        phone: limitText(formState.phone, 100) || undefined,
        email: limitText(emailCheck.normalized, 255) || undefined,
        logoUrl: formState.logoUrl.trim() || undefined,
        bannerUrl: formState.bannerUrl.trim() || undefined,
        description: formState.description.trim() || undefined,
        culture: formState.culture.trim() || undefined,
        benefits: formState.benefits.trim() || undefined,
      };

      if (editingCompany) {
        const res = await api.put<Company>(
          `/admin/companies/${editingCompany.id}`,
          payload,
        );
        return res.data;
      } else {
        const res = await api.post<Company>("/admin/companies", payload);
        return res.data;
      }
    },
    onSuccess: (saved) => {
      toast.success(
        editingCompany
          ? `Đã cập nhật hồ sơ công ty "${saved.name}".`
          : `Đã tạo hồ sơ công ty "${saved.name}".`,
      );
      setFormModalOpen(false);
      setEditingCompany(null);
      setFormState(EMPTY_FORM);
      invalidateCompanyData();
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể lưu hồ sơ công ty."),
      );
    },
  });

  const autofillCompanyMutation = useMutation({
    mutationFn: async (url: string) => {
      const res = await api.post<CompanyProfile>("/admin/companies/autofill", {
        url,
      });
      return res.data;
    },
    onSuccess: (data) => {
      setFormState((prev) => ({
        ...prev,
        name: limitText(data.name, 150) || prev.name,
        website: limitText(data.website, 255) || prev.website,
        logoUrl: data.logoUrl || prev.logoUrl,
        industry: limitText(data.industry, 150) || prev.industry,
        companySize: limitText(data.companySize, 50) || prev.companySize,
        foundedYear: data.foundedYear
          ? String(data.foundedYear)
          : prev.foundedYear,
        location: limitText(data.location, 150) || prev.location,
        phone: limitText(data.phone, 100) || prev.phone,
        email:
          limitText(
            validateAndNormalizeEmails(data.email || "").normalized ||
              data.email,
            255,
          ) || prev.email,
        description: data.description || prev.description,
        culture: data.culture || prev.culture,
        benefits: data.benefits || prev.benefits,
      }));
      toast.success("AI đã tự động điền thông tin từ website doanh nghiệp!");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          "Không thể trích xuất thông tin từ website này.",
        ),
      );
    },
  });

  const approveClaimMutation = useMutation({
    mutationFn: async (companyId: string) => {
      const res = await api.post(
        `/admin/companies/${companyId}/claim/approve`,
      );
      return res.data;
    },
    onSuccess: () => {
      toast.success("Đã duyệt yêu cầu nhận công ty.");
      invalidateCompanyData();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không duyệt được yêu cầu."));
    },
  });

  const rejectClaimMutation = useMutation({
    mutationFn: async (companyId: string) => {
      await api.delete(`/admin/companies/${companyId}/claim`);
    },
    onSuccess: () => {
      toast.success("Đã từ chối yêu cầu nhận công ty.");
      invalidateCompanyData();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Không từ chối được yêu cầu."));
    },
  });

  const companies = companiesQuery.data?.content ?? [];
  const totalElements = companiesQuery.data?.totalElements ?? 0;
  const totalPages = companiesQuery.data?.totalPages ?? 0;
  const claims = claimsQuery.data ?? [];

  const submitSearch = () => {
    setKeyword(keywordInput.trim());
    setPage(0);
  };

  const openAssignModal = (company: Company) => {
    setAssignCompany(company);
    setAssignEmail(company.ownerEmail ?? "");
  };

  const closeAssignModal = () => {
    if (assignOwnerMutation.isPending) return;
    setAssignCompany(null);
    setAssignEmail("");
  };

  const openCreateModal = () => {
    setEditingCompany(null);
    setFormState({ ...EMPTY_FORM });
    setFormModalOpen(true);
  };

  const openEditModal = (company: Company) => {
    setEditingCompany(company);
    setFormState(companyToFormState(company));
    setFormModalOpen(true);
  };

  const closeFormModal = () => {
    if (saveCompanyMutation.isPending || autofillCompanyMutation.isPending) {
      return;
    }
    setFormModalOpen(false);
    setEditingCompany(null);
  };

  const handleAutofillFromWebsite = () => {
    const url = normalizeWebsiteInput(formState.website);
    if (!url) {
      toast.error(
        "Vui lòng nhập website công ty trước khi tự động điền.",
      );
      return;
    }
    // Hiển thị lại URL đã chuẩn hoá để admin biết chính xác địa chỉ đang đọc.
    setFormState((state) => ({ ...state, website: url }));
    autofillCompanyMutation.mutate(url);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-bold text-ink">Quản lý công ty</h2>
          <p className="mt-1 text-sm text-ink-soft">
            {companiesQuery.isLoading ? (
              "Đang tải danh sách doanh nghiệp..."
            ) : (
              <>
                <span className="font-semibold text-ink">{totalElements}</span>{" "}
                doanh nghiệp khớp bộ lọc
                {claims.length > 0 && (
                  <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    <Clock className="h-3 w-3" />
                    {claims.length} yêu cầu nhận công ty chờ duyệt
                  </span>
                )}
              </>
            )}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-1 gap-2 sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={keywordInput}
                onChange={(event) => setKeywordInput(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && submitSearch()}
                placeholder="Tìm tên, MST, ngành, địa điểm..."
                aria-label="Tìm công ty"
                className="w-full rounded-xl border border-line bg-white py-2 pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
            </div>
            <button
              type="button"
              onClick={submitSearch}
              className="shrink-0 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
            >
              Tìm
            </button>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-brand/25 bg-sky px-3.5 py-2 text-xs font-semibold text-brand transition hover:bg-brand hover:text-white"
          >
            <Plus className="h-4 w-4" />
            Thêm công ty
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-white p-1">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.value || "all"}
              type="button"
              onClick={() => {
                setFilter(tab.value);
                setPage(0);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === tab.value
                  ? "bg-brand text-white shadow-sm"
                  : "text-ink-soft hover:bg-canvas hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {(keyword || filter) && (
          <button
            type="button"
            onClick={() => {
              setKeyword("");
              setKeywordInput("");
              setFilter("");
              setPage(0);
            }}
            className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted transition hover:bg-canvas hover:text-ink"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Yêu cầu nhận công ty chờ duyệt */}
      {claims.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-600" />
            <p className="text-sm font-bold text-ink">
              Yêu cầu nhận công ty chờ duyệt
            </p>
            <span className="rounded-full bg-amber-600 px-2 py-0.5 text-[10px] font-bold text-white">
              {claims.length}
            </span>
          </div>
          <div className="mt-3 space-y-2.5">
            {claims.map((claim) => (
              <div
                key={claim.companyId}
                className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  {claim.companyLogoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={claim.companyLogoUrl}
                      alt={claim.companyName}
                      className="h-10 w-10 shrink-0 rounded-lg border border-line object-contain bg-white p-0.5"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky text-xs font-bold text-brand">
                      {initials(claim.companyName)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold text-ink">
                      {claim.companyName}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-muted">
                      <UserRound className="h-3 w-3 shrink-0" />
                      <span className="font-medium text-ink-soft">
                        {claim.requesterName}
                      </span>
                      <span className="truncate">· {claim.requesterEmail}</span>
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                      <span>Gửi lúc {formatDate(claim.requestedAt)}</span>
                      {claim.companyWebsite && (
                        <a
                          href={claim.companyWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-[220px] items-center gap-1 truncate font-medium text-brand hover:underline"
                        >
                          <Globe className="h-3 w-3 shrink-0" />
                          <span className="truncate">
                            {claim.companyWebsite}
                          </span>
                        </a>
                      )}
                      {claim.domainMatched ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                          <BadgeCheck className="h-3 w-3" />
                          Email khớp tên miền
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
                          <ShieldAlert className="h-3 w-3" />
                          Cần đối chiếu thủ công
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2 sm:self-center">
                  <button
                    type="button"
                    onClick={() =>
                      approveClaimMutation.mutate(claim.companyId)
                    }
                    disabled={approveClaimMutation.isPending}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60 sm:flex-initial"
                  >
                    {approveClaimMutation.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                    Duyệt
                  </button>
                  <button
                    type="button"
                    onClick={() => rejectClaimMutation.mutate(claim.companyId)}
                    disabled={rejectClaimMutation.isPending}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:bg-sky disabled:opacity-60 sm:flex-initial"
                  >
                    <X className="h-3.5 w-3.5" />
                    Từ chối
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      {companiesQuery.isLoading ? (
        <LoadingState message="Đang tải danh sách công ty..." />
      ) : companiesQuery.isError ? (
        <ErrorState
          title="Không tải được danh sách công ty"
          message={getApiErrorMessage(
            companiesQuery.error,
            "Vui lòng thử lại sau.",
          )}
          onRetry={() => companiesQuery.refetch()}
        />
      ) : companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Không tìm thấy doanh nghiệp phù hợp"
          description="Thử xóa bộ lọc, đổi từ khóa tìm kiếm hoặc tạo mới hồ sơ công ty."
        />
      ) : (
        <div className="space-y-4">
          {/* ── MOBILE CARD VIEW (< md) ── */}
          <div className="space-y-3 md:hidden">
            {companies.map((company) => (
              <article
                key={company.id}
                className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
              >
                {/* Card top: Logo + Name + Verified badge */}
                <div className="flex items-start gap-3">
                  {company.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={company.logoUrl}
                      alt={company.name}
                      className="h-12 w-12 shrink-0 rounded-xl border border-line bg-white object-contain p-1"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky text-xs font-bold text-brand">
                      {initials(company.name)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={companyPath(company)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="line-clamp-2 text-sm font-bold text-ink transition hover:text-brand"
                      >
                        {company.name}
                      </Link>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {company.verified ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <ShieldCheck className="h-3 w-3 shrink-0" />
                          Đã xác minh
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-line bg-canvas px-2 py-0.5 text-[11px] font-semibold text-muted">
                          <ShieldAlert className="h-3 w-3 shrink-0" />
                          Chưa xác minh
                        </span>
                      )}

                      {typeof company.activeJobCount === "number" &&
                        company.activeJobCount > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-sky px-2 py-0.5 text-[11px] font-semibold text-brand">
                            <Briefcase className="h-3 w-3 shrink-0" />
                            {company.activeJobCount} tin đang tuyển
                          </span>
                        )}
                    </div>
                  </div>
                </div>

                {/* Card meta details */}
                <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-xs text-muted">
                  {company.industry && (
                    <p className="flex items-center gap-1.5">
                      <Factory className="h-3.5 w-3.5 shrink-0 text-muted" />
                      <span className="truncate text-ink-soft">
                        {company.industry}
                      </span>
                    </p>
                  )}

                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-muted" />
                    <span className="line-clamp-1">
                      {company.location || "Chưa cập nhật địa điểm"}
                    </span>
                  </p>

                  {company.website && (
                    <p className="flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 shrink-0 text-muted" />
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="truncate font-medium text-brand hover:underline"
                      >
                        {company.website}
                      </a>
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <span className="flex items-center gap-1.5">
                      <UserRound className="h-3.5 w-3.5 shrink-0 text-brand" />
                      {company.ownerEmail ? (
                        <span className="truncate font-medium text-ink-soft">
                          {company.ownerEmail}
                        </span>
                      ) : (
                        <span className="font-semibold text-amber-700">
                          Chưa có chủ sở hữu
                        </span>
                      )}
                    </span>

                    {company.taxCode && (
                      <span className="rounded bg-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink-soft">
                        MST: {company.taxCode}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card actions */}
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
                  <button
                    type="button"
                    onClick={() => openEditModal(company)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:bg-canvas hover:text-ink"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Chỉnh sửa
                  </button>

                  <button
                    type="button"
                    onClick={() => openAssignModal(company)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-brand transition hover:bg-sky"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {company.ownerEmail ? "Đổi chủ sở hữu" : "Gán chủ sở hữu"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      toggleVerifyMutation.mutate({
                        companyId: company.id,
                        verified: !company.verified,
                      })
                    }
                    disabled={toggleVerifyMutation.isPending}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-60 ${
                      company.verified
                        ? "border-line bg-white text-muted hover:bg-canvas hover:text-ink"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {company.verified ? "Gỡ xác minh" : "Xác minh"}
                  </button>

                  <Link
                    href={companyPath(company)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-muted transition hover:bg-canvas hover:text-ink"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Xem trang
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* ── DESKTOP TABLE VIEW (>= md) ── */}
          <div className="hidden overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-canvas text-[11px] font-semibold uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-4 py-3">Doanh nghiệp</th>
                    <th className="px-4 py-3">Địa điểm & Website</th>
                    <th className="hidden px-4 py-3 xl:table-cell">
                      Tin tuyển dụng
                    </th>
                    <th className="px-4 py-3">Chủ sở hữu</th>
                    <th className="px-4 py-3">Xác minh</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {companies.map((company) => (
                    <tr
                      key={company.id}
                      className="transition-colors hover:bg-canvas"
                    >
                      {/* Company name + logo + industry/MST */}
                      <td className="max-w-[260px] px-4 py-3.5 xl:max-w-[340px]">
                        <div className="flex items-start gap-3">
                          {company.logoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={company.logoUrl}
                              alt={company.name}
                              className="h-10 w-10 shrink-0 rounded-xl border border-line bg-white object-contain p-0.5"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky text-xs font-bold text-brand">
                              {initials(company.name)}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <Link
                              href={companyPath(company)}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={company.name}
                              className="group inline-flex max-w-full items-center gap-1 font-semibold text-ink transition hover:text-brand"
                            >
                              <span className="truncate">{company.name}</span>
                              <ExternalLink className="h-3 w-3 shrink-0 text-muted opacity-0 transition group-hover:opacity-100" />
                            </Link>

                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
                              {company.industry ? (
                                <span className="truncate max-w-[180px] text-ink-soft">
                                  {company.industry}
                                </span>
                              ) : (
                                <span>Chưa rõ lĩnh vực</span>
                              )}
                              {company.taxCode && (
                                <span className="rounded bg-canvas px-1.5 py-0.2 text-[11px] font-medium text-ink-soft">
                                  MST: {company.taxCode}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Location & Website */}
                      <td className="max-w-[210px] px-4 py-3.5">
                        <div className="space-y-1">
                          <p
                            className="flex items-center gap-1.5 text-xs text-ink-soft"
                            title={company.location || undefined}
                          >
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-muted" />
                            <span className="truncate">
                              {company.location || "Chưa cập nhật"}
                            </span>
                          </p>
                          {company.website ? (
                            <a
                              href={company.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex max-w-full items-center gap-1 text-xs font-medium text-brand hover:underline"
                            >
                              <Globe className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">
                                {company.website.replace(/^https?:\/\//i, "")}
                              </span>
                            </a>
                          ) : (
                            <span className="block text-[11px] text-muted">
                              Chưa có website
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Active jobs + Created date */}
                      <td className="hidden whitespace-nowrap px-4 py-3.5 xl:table-cell">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              (company.activeJobCount ?? 0) > 0
                                ? "bg-sky text-brand"
                                : "bg-canvas text-muted"
                            }`}
                          >
                            <Briefcase className="h-3 w-3" />
                            {company.activeJobCount ?? 0} tin đang tuyển
                          </span>
                          <p className="flex items-center gap-1 text-[11px] text-muted">
                            <Calendar className="h-3 w-3 shrink-0" />
                            {formatDate(company.createdAt)}
                          </p>
                        </div>
                      </td>

                      {/* Owner */}
                      <td className="max-w-[200px] px-4 py-3.5">
                        <div className="space-y-1">
                          {company.ownerEmail ? (
                            <span
                              className="flex items-center gap-1.5 text-xs font-medium text-ink-soft"
                              title={company.ownerEmail}
                            >
                              <UserRound className="h-3.5 w-3.5 shrink-0 text-brand" />
                              <span className="truncate">
                                {company.ownerEmail}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                              <ShieldAlert className="h-3 w-3 shrink-0" />
                              Chưa có chủ sở hữu
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openAssignModal(company)}
                            className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-brand hover:underline"
                          >
                            <UserPlus className="h-3 w-3 shrink-0" />
                            {company.ownerEmail
                              ? "Đổi chủ sở hữu"
                              : "Gán nhà tuyển dụng"}
                          </button>
                        </div>
                      </td>

                      {/* Verification status */}
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <div className="space-y-1">
                          {company.verified ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                              Đã xác minh
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-2.5 py-0.5 text-xs font-semibold text-muted">
                              <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                              Chưa xác minh
                            </span>
                          )}
                          <div>
                            <button
                              type="button"
                              onClick={() =>
                                toggleVerifyMutation.mutate({
                                  companyId: company.id,
                                  verified: !company.verified,
                                })
                              }
                              disabled={toggleVerifyMutation.isPending}
                              className="text-[11px] font-semibold text-ink-soft transition hover:text-brand hover:underline disabled:opacity-50"
                            >
                              {company.verified
                                ? "Gỡ xác minh"
                                : "Đánh dấu xác minh"}
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(company)}
                            title="Chỉnh sửa hồ sơ công ty"
                            className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-brand/30 hover:bg-sky hover:text-brand"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Sửa
                          </button>
                          <Link
                            href={companyPath(company)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Xem trang công ty"
                            className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-muted transition hover:bg-canvas hover:text-ink"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Xem
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            pageSize={PAGE_SIZE}
            itemLabel="công ty"
            onChange={setPage}
          />
        </div>
      )}

      {/* Modal gán chủ sở hữu */}
      <Modal
        open={!!assignCompany}
        onClose={closeAssignModal}
        title="Gán nhà tuyển dụng"
        description={
          assignCompany
            ? `Chọn tài khoản nhà tuyển dụng quản lý "${assignCompany.name}".`
            : undefined
        }
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={closeAssignModal}
              disabled={assignOwnerMutation.isPending}
              className="rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:bg-canvas disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={() => assignOwnerMutation.mutate()}
              disabled={
                !assignEmail.trim() || assignOwnerMutation.isPending
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
            >
              {assignOwnerMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UserPlus className="h-3.5 w-3.5" />
              )}
              Gán chủ sở hữu
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-soft">
              Email nhà tuyển dụng
            </label>
            <input
              type="email"
              list="recruiter-email-options"
              value={assignEmail}
              onChange={(event) => setAssignEmail(event.target.value)}
              placeholder="recruiter@congty.vn"
              className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
            />
            <datalist id="recruiter-email-options">
              {(recruitersQuery.data?.content ?? []).map((recruiter) => (
                <option key={recruiter.id} value={recruiter.email}>
                  {recruiter.fullName}
                </option>
              ))}
            </datalist>
            <p className="mt-1 text-[11px] text-muted">
              Gõ email hoặc chọn từ danh sách tài khoản nhà tuyển dụng. Mỗi tài
              khoản chỉ quản lý một công ty.
            </p>
          </div>

          {assignCompany?.ownerEmail && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
              Công ty hiện thuộc{" "}
              <strong>{assignCompany.ownerEmail}</strong>. Gán tài khoản mới sẽ
              chuyển quyền sở hữu sang tài khoản đó.
            </p>
          )}

          {assignCompany && !assignCompany.website && (
            <p className="rounded-xl border border-line bg-canvas px-3 py-2 text-[11px] leading-relaxed text-muted">
              Công ty chưa có website. Nên bổ sung website trước khi gán để hệ
              thống đối chiếu tên miền email khi nhà tuyển dụng tự nhận công ty.
            </p>
          )}
        </div>
      </Modal>

      {/* Modal thêm mới / chỉnh sửa công ty */}
      <Modal
        open={formModalOpen}
        onClose={closeFormModal}
        title={
          editingCompany
            ? "Chỉnh sửa hồ sơ doanh nghiệp"
            : "Thêm hồ sơ doanh nghiệp mới"
        }
        description={
          editingCompany
            ? `Cập nhật thông tin cho "${editingCompany.name}".`
            : "Tạo nhanh hồ sơ công ty hoặc tự động trích xuất từ Website bằng AI."
        }
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={closeFormModal}
              disabled={saveCompanyMutation.isPending}
              className="rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold text-ink-soft transition hover:bg-canvas disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={() => saveCompanyMutation.mutate()}
              disabled={
                !formState.name.trim() ||
                saveCompanyMutation.isPending ||
                autofillCompanyMutation.isPending
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
            >
              {saveCompanyMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              {editingCompany ? "Lưu thay đổi" : "Tạo công ty"}
            </button>
          </div>
        }
      >
        <div className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          {/* Website + AI Autofill */}
          <div className="rounded-xl border border-brand/20 bg-sky/60 p-3.5">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
              <Globe className="h-3.5 w-3.5 text-brand" />
              Website doanh nghiệp & AI tự động điền
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={formState.website}
                maxLength={255}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, website: e.target.value }))
                }
                placeholder="https://congty.vn"
                className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
              <button
                type="button"
                onClick={handleAutofillFromWebsite}
                disabled={autofillCompanyMutation.isPending}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
              >
                {autofillCompanyMutation.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                Tự động điền từ Website
              </button>
            </div>
            <p className="mt-1 text-[11px] text-muted">
              Nhập URL website công ty và nhấn &quot;Tự động điền từ Website&quot; để
              WaterCrawl + Gemini AI bóc tách tên, ngành nghề, địa chỉ và giới
              thiệu.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-ink-soft">
                Tên doanh nghiệp <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                value={formState.name}
                maxLength={150}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, name: e.target.value }))
                }
                placeholder="CÔNG TY CỔ PHẦN..."
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-ink-soft">
                <Factory className="h-3.5 w-3.5 text-muted" />
                Lĩnh vực / Ngành nghề
              </label>
              <input
                type="text"
                value={formState.industry}
                maxLength={150}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, industry: e.target.value }))
                }
                placeholder="Công nghệ thông tin, Xây dựng..."
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-ink-soft">
                <FileText className="h-3.5 w-3.5 text-muted" />
                Mã số thuế
              </label>
              <input
                type="text"
                value={formState.taxCode}
                maxLength={50}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, taxCode: e.target.value }))
                }
                placeholder="0101234567"
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-ink-soft">
                <Users className="h-3.5 w-3.5 text-muted" />
                Quy mô nhân sự
              </label>
              <select
                value={formState.companySize}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, companySize: e.target.value }))
                }
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              >
                <option value="">-- Chọn quy mô --</option>
                {COMPANY_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-ink-soft">
                <Calendar className="h-3.5 w-3.5 text-muted" />
                Năm thành lập
              </label>
              <input
                type="number"
                value={formState.foundedYear}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, foundedYear: e.target.value }))
                }
                placeholder="2018"
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-ink-soft">
                <MapPin className="h-3.5 w-3.5 text-muted" />
                Địa chỉ trụ sở
              </label>
              <input
                type="text"
                value={formState.location}
                maxLength={150}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, location: e.target.value }))
                }
                placeholder="Tầng 10, Tòa nhà Technopark, Hà Nội..."
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-ink-soft">
                <Phone className="h-3.5 w-3.5 text-muted" />
                Điện thoại liên hệ
              </label>
              <input
                type="text"
                value={formState.phone}
                maxLength={100}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, phone: e.target.value }))
                }
                placeholder="024 1234 5678 - 0985 448 048"
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
              <p className="mt-1 text-[11px] text-muted">
                Có thể nhập nhiều số, ngăn cách bằng dấu phẩy hoặc gạch ngang.
              </p>
            </div>

            <div>
              <label className="mb-1 flex items-center justify-between gap-1 text-xs font-semibold text-ink-soft">
                <span className="flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-muted" />
                  Email doanh nghiệp
                </span>
                {splitEmailTokens(formState.email).length > 1 && (
                  <span className="rounded-full bg-sky px-2 py-0.5 text-[10px] font-bold text-brand">
                    {splitEmailTokens(formState.email).length} email
                  </span>
                )}
              </label>
              <input
                type="text"
                value={formState.email}
                maxLength={255}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, email: e.target.value }))
                }
                onBlur={() => {
                  const check = validateAndNormalizeEmails(formState.email);
                  if (!check.invalidToken && check.normalized) {
                    setFormState((s) => ({ ...s, email: check.normalized }));
                  }
                }}
                placeholder="hr@congty.vn, info@congty.vn"
                className={`w-full rounded-xl border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                  validateAndNormalizeEmails(formState.email).invalidToken
                    ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/15"
                    : "border-line focus:border-brand focus:ring-brand/10"
                }`}
              />
              {(() => {
                const check = validateAndNormalizeEmails(formState.email);
                if (check.invalidToken) {
                  return (
                    <p className="mt-1 text-[11px] font-semibold text-rose-600">
                      Địa chỉ &quot;{check.invalidToken}&quot; không đúng định dạng email.
                    </p>
                  );
                }
                if (check.validEmails.length > 1) {
                  return (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {check.validEmails.map((addr) => (
                        <span
                          key={addr}
                          className="inline-flex items-center gap-1 rounded-md border border-brand/20 bg-sky/70 px-2 py-0.5 text-[11px] font-medium text-brand-strong"
                        >
                          {addr}
                          <button
                            type="button"
                            title={`Xóa ${addr}`}
                            onClick={() => {
                              const remaining = check.validEmails.filter(
                                (item) => item !== addr,
                              );
                              setFormState((s) => ({
                                ...s,
                                email: remaining.join(", "),
                              }));
                            }}
                            className="rounded text-muted hover:text-rose-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  );
                }
                return (
                  <p className="mt-1 text-[11px] text-muted">
                    Hỗ trợ nhập 1 hoặc nhiều email (ngăn cách bằng dấu phẩy hoặc gạch ngang).
                  </p>
                );
              })()}
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-ink-soft">
                  Logo URL
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-sky px-2 py-0.5 text-[11px] font-semibold text-brand transition hover:bg-brand hover:text-white">
                  {uploadingField === "logos" ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Upload className="h-3 w-3" />
                  )}
                  Tải ảnh lên R2
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingField !== null}
                    onChange={(e) => {
                      void handleUploadCompanyMedia(e.target.files?.[0], "logos");
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={formState.logoUrl}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, logoUrl: e.target.value }))
                }
                placeholder="https://.../logo.png hoặc bấm Tải ảnh lên R2"
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-ink-soft">
                  Ảnh bìa (Banner URL)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-sky px-2 py-0.5 text-[11px] font-semibold text-brand transition hover:bg-brand hover:text-white">
                  {uploadingField === "banners" ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Upload className="h-3 w-3" />
                  )}
                  Tải ảnh lên R2
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingField !== null}
                    onChange={(e) => {
                      void handleUploadCompanyMedia(e.target.files?.[0], "banners");
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={formState.bannerUrl}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, bannerUrl: e.target.value }))
                }
                placeholder="https://.../banner.jpg hoặc bấm Tải ảnh lên R2"
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-ink-soft">
                Giới thiệu công ty
              </label>
              <textarea
                rows={4}
                value={formState.description}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, description: e.target.value }))
                }
                placeholder="Mô tả về lĩnh vực hoạt động, tầm nhìn, sứ mệnh của doanh nghiệp..."
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-soft">
                Môi trường & Văn hóa
              </label>
              <textarea
                rows={3}
                value={formState.culture}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, culture: e.target.value }))
                }
                placeholder="Văn hóa làm việc tại doanh nghiệp..."
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-soft">
                Chế độ đãi ngộ & Phúc lợi
              </label>
              <textarea
                rows={3}
                value={formState.benefits}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, benefits: e.target.value }))
                }
                placeholder="Bảo hiểm, thưởng dự án, đào tạo..."
                className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
