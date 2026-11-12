"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { JOB_CATEGORIES } from "@/lib/job-categories";
import { jobPath } from "@/lib/urls";
import type { Company, PageResponse } from "@/types/job";
import type { CompanyRequest } from "@/types/company";
import type {
  JobDraft,
  JobImportResult,
  CompanyProfile,
} from "@/types/web-scrape";
import { CompanyCombobox } from "@/components/ui/company-combobox";
import { toast } from "sonner";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  ExternalLink,
  Link2,
  Loader2,
  Plus,
  Save,
  Scissors,
  Sparkles,
  Wand2,
} from "lucide-react";

const baseInputClass =
  "w-full rounded-lg border bg-white px-3 py-2 text-sm transition focus:outline-none focus:ring-2";
const normalInputClass = `${baseInputClass} border-line focus:border-brand focus:ring-brand/10`;
const errorInputClass = `${baseInputClass} border-rose-500 bg-rose-50/30 text-ink focus:border-rose-600 focus:ring-rose-500/15`;
const labelClass =
  "mb-1 flex items-center justify-between gap-2 text-xs font-semibold text-ink-soft";

type JobFieldKey =
  | "title"
  | "companyId"
  | "companyName"
  | "location"
  | "workMode"
  | "level"
  | "experience"
  | "education"
  | "category"
  | "salaryMin"
  | "salaryMax"
  | "skills"
  | "description"
  | "requirements"
  | "benefits";

type CompanyFieldKey =
  | "name"
  | "website"
  | "industry"
  | "location"
  | "companySize"
  | "foundedYear"
  | "phone"
  | "email"
  | "logoUrl"
  | "description";

const JOB_FIELD_LABELS: Record<JobFieldKey, string> = {
  title: "Tiêu đề tin tuyển dụng",
  companyId: "Công ty trong hệ thống",
  companyName: "Tên công ty trên trang gốc",
  location: "Địa điểm",
  workMode: "Hình thức làm việc",
  level: "Cấp bậc",
  experience: "Kinh nghiệm",
  education: "Học vấn",
  category: "Ngành nghề",
  salaryMin: "Lương tối thiểu (VND)",
  salaryMax: "Lương tối đa (VND)",
  skills: "Kỹ năng",
  description: "Mô tả công việc",
  requirements: "Yêu cầu ứng viên",
  benefits: "Phúc lợi",
};

const COMPANY_FIELD_LABELS: Record<CompanyFieldKey, string> = {
  name: "Tên công ty",
  website: "Website công ty",
  industry: "Lĩnh vực",
  location: "Địa điểm công ty",
  companySize: "Quy mô nhân sự",
  foundedYear: "Năm thành lập",
  phone: "Số điện thoại",
  email: "Email liên hệ",
  logoUrl: "Logo URL",
  description: "Giới thiệu công ty",
};

const JOB_LIMITS: Partial<Record<JobFieldKey, number>> = {
  title: 200,
  location: 150,
  workMode: 50,
  level: 50,
  experience: 50,
  education: 100,
};

const COMPANY_LIMITS: Partial<Record<CompanyFieldKey, number>> = {
  name: 150,
  website: 255,
  industry: 150,
  location: 150,
  companySize: 50,
  phone: 20,
  email: 150,
};

/** Cho phép admin nhập "congty.vn" thay vì bắt buộc gõ https://. */
const normalizeWebsiteInput = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

function validateJobDraft(
  draft: JobDraft | null,
  companyId: string,
): Partial<Record<JobFieldKey, string>> {
  const errors: Partial<Record<JobFieldKey, string>> = {};
  if (!draft) return errors;

  if (!draft.title?.trim()) {
    errors.title = "Tiêu đề tin tuyển dụng không được để trống.";
  } else if (draft.title.trim().length > 200) {
    errors.title = `Đang dài ${draft.title.trim().length}/200 ký tự (vượt quá 200 ký tự).`;
  }

  if (!companyId) {
    errors.companyId =
      'Chưa chọn công ty trong hệ thống. Hãy chọn ở danh sách hoặc bấm "Tạo công ty mới" ở khung phía trên.';
  }

  if ((draft.location?.trim().length ?? 0) > 150) {
    errors.location = `Địa điểm đang dài ${draft.location.trim().length}/150 ký tự (tối đa 150 ký tự).`;
  }

  if ((draft.workMode?.trim().length ?? 0) > 50) {
    errors.workMode = `Hình thức làm việc đang dài ${draft.workMode.trim().length}/50 ký tự (tối đa 50 ký tự).`;
  }

  if ((draft.level?.trim().length ?? 0) > 50) {
    errors.level = `Cấp bậc đang dài ${draft.level.trim().length}/50 ký tự (tối đa 50 ký tự).`;
  }

  if ((draft.experience?.trim().length ?? 0) > 50) {
    errors.experience = `Kinh nghiệm đang dài ${draft.experience.trim().length}/50 ký tự (tối đa 50 ký tự).`;
  }

  if ((draft.education?.trim().length ?? 0) > 100) {
    errors.education = `Học vấn đang dài ${draft.education.trim().length}/100 ký tự (tối đa 100 ký tự). Hãy rút gọn hoặc chuyển chi tiết xuống mục Yêu cầu ứng viên.`;
  }

  if (!draft.negotiable) {
    if (draft.salaryMin != null && draft.salaryMin < 0) {
      errors.salaryMin = "Lương tối thiểu không được nhỏ hơn 0.";
    }
    if (draft.salaryMax != null && draft.salaryMax < 0) {
      errors.salaryMax = "Lương tối đa không được nhỏ hơn 0.";
    }
    if (
      draft.salaryMin != null &&
      draft.salaryMax != null &&
      draft.salaryMin > draft.salaryMax
    ) {
      errors.salaryMin =
        "Lương tối thiểu không được lớn hơn lương tối đa.";
      errors.salaryMax =
        "Lương tối đa phải lớn hơn hoặc bằng lương tối thiểu.";
    }
  }

  if (!draft.description?.trim()) {
    errors.description = "Mô tả công việc không được để trống.";
  }

  return errors;
}

function validateCompanyForm(
  form: CompanyRequest,
  rawWebsite: string,
  fallbackName?: string,
): Partial<Record<CompanyFieldKey, string>> {
  const errors: Partial<Record<CompanyFieldKey, string>> = {};
  const name = (form.name || fallbackName || "").trim();

  if (!name) {
    errors.name = "Tên công ty không được để trống.";
  } else if (name.length > 150) {
    errors.name = `Tên công ty đang dài ${name.length}/150 ký tự (tối đa 150 ký tự).`;
  }

  const website = normalizeWebsiteInput(rawWebsite) || (form.website ?? "").trim();
  if (website) {
    if (!/^https?:\/\/.+/i.test(website)) {
      errors.website = "Website phải bắt đầu bằng http:// hoặc https://.";
    } else if (website.length > 255) {
      errors.website = `Website đang dài ${website.length}/255 ký tự (tối đa 255 ký tự).`;
    }
  }

  if ((form.industry?.trim().length ?? 0) > 150) {
    errors.industry = `Lĩnh vực đang dài ${form.industry!.trim().length}/150 ký tự (tối đa 150 ký tự).`;
  }

  if ((form.location?.trim().length ?? 0) > 150) {
    errors.location = `Địa điểm đang dài ${form.location!.trim().length}/150 ký tự (tối đa 150 ký tự).`;
  }

  if ((form.companySize?.trim().length ?? 0) > 50) {
    errors.companySize = `Quy mô nhân sự đang dài ${form.companySize!.trim().length}/50 ký tự (tối đa 50 ký tự).`;
  }

  if (form.foundedYear != null) {
    const currentYear = new Date().getFullYear();
    if (form.foundedYear < 1900 || form.foundedYear > currentYear) {
      errors.foundedYear = `Năm thành lập phải từ 1900 đến ${currentYear}.`;
    }
  }

  if (form.phone?.trim()) {
    const phone = form.phone.trim();
    if (phone.length > 20) {
      errors.phone = `Số điện thoại đang dài ${phone.length}/20 ký tự (tối đa 20 ký tự).`;
    } else if (!/^[0-9+().\-\s]{8,20}$/.test(phone)) {
      errors.phone =
        "Số điện thoại không hợp lệ (chỉ gồm 8–20 chữ số, dấu +, dấu cách hoặc gạch ngang).";
    }
  }

  if (form.email?.trim()) {
    const email = form.email.trim();
    if (email.length > 150) {
      errors.email = `Email đang dài ${email.length}/150 ký tự (tối đa 150 ký tự).`;
    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      errors.email = "Email liên hệ không đúng định dạng (ví dụ: hr@congty.vn).";
    }
  }

  return errors;
}

export default function AdminJobImportPage() {
  const [url, setUrl] = useState("");
  const [draft, setDraft] = useState<JobDraft | null>(null);
  const [companyId, setCompanyId] = useState("");
  const [newCompanyWebsite, setNewCompanyWebsite] = useState("");
  const [companyForm, setCompanyForm] = useState<CompanyRequest>({ name: "" });
  const [companyProfileLoaded, setCompanyProfileLoaded] = useState(false);

  // Lỗi chi tiết theo từng trường
  const [jobServerErrors, setJobServerErrors] = useState<
    Partial<Record<JobFieldKey, string>>
  >({});
  const [companyServerErrors, setCompanyServerErrors] = useState<
    Partial<Record<CompanyFieldKey, string>>
  >({});
  const [triedSaveJob, setTriedSaveJob] = useState(false);
  const [triedCreateCompany, setTriedCreateCompany] = useState(false);

  // Chặn bấm "Lưu" hai lần trong cùng một tick render.
  const savingRef = useRef(false);
  const [skillsText, setSkillsText] = useState("");
  const [result, setResult] = useState<JobImportResult | null>(null);
  const [formattingField, setFormattingField] = useState<
    "description" | "requirements" | "benefits" | null
  >(null);

  const companiesQuery = useQuery<PageResponse<Company>>({
    queryKey: ["admin-companies-import"],
    queryFn: async () => {
      const res = await api.get<PageResponse<Company>>(
        "/admin/companies?size=200",
      );
      return res.data;
    },
    retry: false,
  });

  const companies = companiesQuery.data?.content ?? [];

  // Lỗi client-side tự động kiểm tra độ dài / điều kiện của từng mục
  const liveJobErrors = useMemo(
    () => validateJobDraft(draft, companyId),
    [draft, companyId],
  );

  const liveCompanyErrors = useMemo(
    () =>
      validateCompanyForm(
        companyForm,
        newCompanyWebsite,
        draft?.companyName,
      ),
    [companyForm, newCompanyWebsite, draft?.companyName],
  );

  // Kết hợp lỗi quá giới hạn ký tự (hiện ngay lập tức) + lỗi bắt buộc khi bấm Lưu + lỗi từ Server
  const activeJobErrors = useMemo(() => {
    const merged: Partial<Record<JobFieldKey, string>> = {};
    for (const [k, v] of Object.entries(liveJobErrors) as [
      JobFieldKey,
      string,
    ][]) {
      // Các lỗi vượt quá độ dài ký tự hoặc lương ngược hiển thị ngay lập tức
      const isImmediateError =
        k !== "companyId" && k !== "title" && k !== "description"
          ? true
          : (draft?.[k as "title"]?.length ?? 0) > 200;
      if (triedSaveJob || isImmediateError) {
        merged[k] = v;
      }
    }
    return { ...merged, ...jobServerErrors };
  }, [liveJobErrors, triedSaveJob, jobServerErrors, draft]);

  const activeCompanyErrors = useMemo(() => {
    const merged: Partial<Record<CompanyFieldKey, string>> = {};
    for (const [k, v] of Object.entries(liveCompanyErrors) as [
      CompanyFieldKey,
      string,
    ][]) {
      const isImmediateError = k !== "name" || (companyForm.name?.length ?? 0) > 150;
      if (triedCreateCompany || isImmediateError) {
        merged[k] = v;
      }
    }
    return { ...merged, ...companyServerErrors };
  }, [liveCompanyErrors, triedCreateCompany, companyServerErrors, companyForm.name]);

  const scrollToField = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      if ("focus" in el && typeof (el as HTMLElement).focus === "function") {
        (el as HTMLElement).focus();
      }
    }
  };

  const previewMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<JobDraft>("/admin/jobs/import-url", {
        url: url.trim(),
      });
      return res.data;
    },
    onSuccess: (data) => {
      setDraft(data);
      setSkillsText(data.skills.join(", "));
      setResult(null);
      setTriedSaveJob(false);
      setTriedCreateCompany(false);
      setJobServerErrors({});
      setCompanyServerErrors({});
      setCompanyProfileLoaded(false);
      setCompanyForm({
        name: data.companyName || "",
        location: data.location || "",
      });
      setNewCompanyWebsite("");
      const match = companies.find(
        (item) =>
          item.name.trim().toLowerCase() ===
          (data.companyName ?? "").trim().toLowerCase(),
      );
      if (match) {
        setCompanyId(match.id);
      } else {
        setCompanyId("");
      }
      toast.success("Đã bóc tách tin tuyển dụng. Kiểm tra lại trước khi lưu.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          "Không đọc được link này. Trang có thể chặn công cụ cào hoặc yêu cầu đăng nhập.",
        ),
      );
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!draft) {
        throw new Error("Chưa có bản nháp để lưu.");
      }
      const skills = skillsText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      const res = await api.post<JobImportResult>(
        "/admin/jobs/import-url/confirm",
        {
          ...draft,
          title: draft.title.trim(),
          description: draft.description.trim(),
          skills,
          companyId: companyId || null,
          sourceUrl: draft.sourceUrl || url.trim(),
        },
      );
      return res.data;
    },
    onSuccess: (data) => {
      setResult(data);
      setJobServerErrors({});
      toast.success("Đã tạo tin tuyển dụng từ URL thành công!");
    },
    onError: (error) => {
      const fieldErrs = getApiFieldErrors(error);
      if (Object.keys(fieldErrs).length > 0) {
        setJobServerErrors(fieldErrs as Partial<Record<JobFieldKey, string>>);
        const firstKey = Object.keys(fieldErrs)[0];
        if (firstKey) scrollToField(`job-field-${firstKey}`);
      }
      toast.error(
        getApiErrorMessage(error, "Không lưu được tin tuyển dụng."),
      );
    },
    onSettled: () => {
      savingRef.current = false;
    },
  });

  const handleSave = () => {
    if (savingRef.current || result || !draft) {
      return;
    }
    setTriedSaveJob(true);
    setJobServerErrors({});

    const validationErrors = validateJobDraft(draft, companyId);
    const errorKeys = Object.keys(validationErrors) as JobFieldKey[];
    if (errorKeys.length > 0) {
      const firstKey = errorKeys[0];
      scrollToField(`job-field-${firstKey}`);
      const firstLabel = JOB_FIELD_LABELS[firstKey] || firstKey;
      toast.error(
        `Chưa thể lưu — Mục [${firstLabel}]: ${validationErrors[firstKey]}`,
      );
      return;
    }

    savingRef.current = true;
    saveMutation.mutate();
  };

  const updateDraft = (patch: Partial<JobDraft>) => {
    setDraft((current) => (current ? { ...current, ...patch } : current));
    const changedKeys = Object.keys(patch) as JobFieldKey[];
    if (changedKeys.some((k) => jobServerErrors[k])) {
      setJobServerErrors((prev) => {
        const next = { ...prev };
        for (const k of changedKeys) delete next[k];
        return next;
      });
    }
  };

  const updateCompanyFormField = (patch: Partial<CompanyRequest>) => {
    setCompanyForm((current) => ({ ...current, ...patch }));
    const changedKeys = Object.keys(patch) as CompanyFieldKey[];
    if (changedKeys.some((k) => companyServerErrors[k])) {
      setCompanyServerErrors((prev) => {
        const next = { ...prev };
        for (const k of changedKeys) delete next[k];
        return next;
      });
    }
  };

  // Tự động lấy logo + giới thiệu + thông tin công ty từ website.
  const autofillCompanyMutation = useMutation({
    mutationFn: async () => {
      const website = normalizeWebsiteInput(newCompanyWebsite);
      if (!website) {
        throw new Error(
          "Vui lòng nhập website công ty trước khi lấy thông tin.",
        );
      }
      const res = await api.post<CompanyProfile>("/admin/companies/autofill", {
        url: website,
      });
      return res.data;
    },
    onSuccess: (profile) => {
      setCompanyServerErrors({});
      setCompanyForm((current) => ({
        ...current,
        name: (profile.name || "").trim() || current.name,
        logoUrl: profile.logoUrl || current.logoUrl,
        website: profile.website || newCompanyWebsite.trim(),
        description: profile.description || current.description,
        location: profile.location || current.location,
        industry: profile.industry || current.industry,
        phone: profile.phone || current.phone,
        email: profile.email || current.email,
        companySize: profile.companySize || current.companySize,
        foundedYear: profile.foundedYear ?? current.foundedYear,
        culture: profile.culture || current.culture,
        benefits: profile.benefits || current.benefits,
      }));
      if (profile.website) setNewCompanyWebsite(profile.website);
      setCompanyProfileLoaded(true);
      toast.success(
        "Đã lấy logo và thông tin công ty từ website. Kiểm tra lại các mục trước khi bấm Tạo công ty mới.",
      );
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          "Không lấy được thông tin công ty từ website này.",
        ),
      );
    },
  });

  // Tạo nhanh hồ sơ công ty ngay trong luồng nhập tin khi công ty chưa tồn tại.
  const createCompanyMutation = useMutation({
    mutationFn: async () => {
      const name = (companyForm.name || draft?.companyName || "").trim();
      const res = await api.post<Company>("/admin/companies", {
        ...companyForm,
        name,
        website:
          normalizeWebsiteInput(newCompanyWebsite) ||
          companyForm.website ||
          null,
        location: companyForm.location || draft?.location || null,
      });
      return res.data;
    },
    onSuccess: async (company) => {
      await companiesQuery.refetch();
      setCompanyId(company.id);
      setJobServerErrors((prev) => {
        const next = { ...prev };
        delete next.companyId;
        return next;
      });
      setCompanyServerErrors({});
      setTriedCreateCompany(false);
      setNewCompanyWebsite("");
      setCompanyForm({ name: "" });
      setCompanyProfileLoaded(false);
      setDraft((current) =>
        current ? { ...current, companyName: company.name } : current,
      );
      toast.success(`Đã tạo hồ sơ công ty "${company.name}".`);
    },
    onError: (error) => {
      const fieldErrs = getApiFieldErrors(error);
      if (Object.keys(fieldErrs).length > 0) {
        setCompanyServerErrors(
          fieldErrs as Partial<Record<CompanyFieldKey, string>>,
        );
        const firstKey = Object.keys(fieldErrs)[0];
        if (firstKey) scrollToField(`company-field-${firstKey}`);
      }
      toast.error(
        getApiErrorMessage(error, "Không tạo được hồ sơ công ty."),
      );
    },
  });

  const handleCreateCompany = () => {
    setTriedCreateCompany(true);
    setCompanyServerErrors({});
    const validationErrors = validateCompanyForm(
      companyForm,
      newCompanyWebsite,
      draft?.companyName,
    );
    const errorKeys = Object.keys(validationErrors) as CompanyFieldKey[];
    if (errorKeys.length > 0) {
      const firstKey = errorKeys[0];
      scrollToField(`company-field-${firstKey}`);
      const firstLabel = COMPANY_FIELD_LABELS[firstKey] || firstKey;
      toast.error(
        `Chưa thể tạo công ty — Mục [${firstLabel}]: ${validationErrors[firstKey]}`,
      );
      return;
    }
    createCompanyMutation.mutate();
  };

  const handleFormat = async (
    field: "description" | "requirements" | "benefits",
  ) => {
    if (!draft) return;
    setFormattingField(field);
    try {
      const text = (() => {
        switch (field) {
          case "description":
            return draft.description;
          case "requirements":
            return draft.requirements ?? "";
          case "benefits":
            return draft.benefits ?? "";
        }
      })();
      if (!text.trim()) {
        toast.info("Không có nội dung để làm đẹp.");
        return;
      }
      const res = await api.post<{ formatted: string }>(
        "/tools/ai/format-text",
        {
          text,
          type: field,
        },
      );
      let formatted = res.data.formatted ?? "";
      try {
        if (formatted.trimStart().startsWith("{")) {
          const parsed = JSON.parse(formatted);
          const parts: string[] = [];
          for (const v of Object.values(parsed)) {
            if (Array.isArray(v)) parts.push(...v.map(String));
            else parts.push(String(v));
          }
          formatted = parts.join("\n");
        }
      } catch {
        // giữ nguyên raw nếu parse thất bại
      }
      switch (field) {
        case "description":
          updateDraft({ description: formatted });
          break;
        case "requirements":
          updateDraft({ requirements: formatted });
          break;
        case "benefits":
          updateDraft({ benefits: formatted });
          break;
      }
      toast.success("Đã làm đẹp nội dung bằng AI.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Không làm đẹp được nội dung."));
    } finally {
      setFormattingField(null);
    }
  };

  const matchedCompany = companies.find((item) => item.id === companyId);

  const renderCharCounter = (
    value: string | undefined,
    max: number,
    onTrim: () => void,
  ) => {
    const len = (value ?? "").trim().length;
    const isOver = len > max;
    return (
      <span className="inline-flex items-center gap-1.5">
        <span
          className={`text-[11px] font-medium ${
            isOver ? "font-bold text-rose-600" : "text-muted"
          }`}
        >
          {len}/{max}
        </span>
        {isOver && (
          <button
            type="button"
            onClick={onTrim}
            title={`Cắt gọn về đúng ${max} ký tự`}
            className="inline-flex items-center gap-0.5 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 transition hover:bg-rose-200"
          >
            <Scissors className="h-2.5 w-2.5" />
            Rút gọn
          </button>
        )}
      </span>
    );
  };

  const renderFieldError = (message?: string) => {
    if (!message) return null;
    return (
      <p className="mt-1 flex items-start gap-1 text-xs font-medium text-rose-600">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>{message}</span>
      </p>
    );
  };

  const jobErrorEntries = Object.entries(activeJobErrors) as [
    JobFieldKey,
    string,
  ][];
  const companyErrorEntries = Object.entries(activeCompanyErrors) as [
    CompanyFieldKey,
    string,
  ][];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/jobs"
            className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-brand"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Quay lại quản lý tin
          </Link>
          <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
            <Link2 className="h-5 w-5 text-brand" />
            Nhập tin tuyển dụng từ URL
          </h2>
          <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-muted">
            Dán link tin tuyển dụng từ trang bên ngoài. WaterCrawl đọc nội dung
            sạch, AI bóc tách thành các trường của FindWork để admin kiểm tra
            trước khi lưu.
          </p>
        </div>
      </div>

      {/* Bước 1: nhập URL */}
      <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <div className="mb-2 flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
            1
          </span>
          <p className="text-sm font-bold text-ink">Dán link tin tuyển dụng</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Link2 className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
            <input
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://topcv.vn/tin-tuyen-dung/..."
              maxLength={1000}
              className={`${normalInputClass} pl-9`}
            />
          </div>
          <button
            type="button"
            onClick={() => previewMutation.mutate()}
            disabled={!url.trim() || previewMutation.isPending}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
          >
            {previewMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Đọc và bóc tách
          </button>
        </div>
        <p className="mt-1.5 text-[11px] text-muted">
          Chỉ hỗ trợ trang công khai, không yêu cầu đăng nhập. Thời gian xử lý
          khoảng 10–40 giây.
        </p>
      </div>

      {/* Bước 2: kiểm tra bản nháp */}
      {draft && (
        <div className="space-y-4 rounded-2xl border border-line bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                2
              </span>
              <p className="text-sm font-bold text-ink">
                Kiểm tra và chỉnh sửa trước khi lưu
              </p>
            </div>
            <a
              href={draft.sourceUrl || url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
            >
              Mở trang gốc <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {!matchedCompany ? (
            <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-[11px] leading-relaxed text-amber-800">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Chưa có công ty
                  {draft.companyName ? ` "${draft.companyName}"` : ""} trong hệ
                  thống. Bạn có thể chọn một công ty ở mục{" "}
                  <strong>Công ty trong hệ thống</strong> bên dưới, hoặc lấy
                  thông tin từ website rồi bấm <strong>Tạo công ty mới</strong>{" "}
                  ngay tại đây.
                </span>
              </div>

              <div
                id="company-field-website"
                className="flex flex-col gap-2 pl-5 sm:flex-row sm:flex-wrap sm:items-center"
              >
                <input
                  value={newCompanyWebsite}
                  onChange={(event) => {
                    setNewCompanyWebsite(event.target.value);
                    if (companyServerErrors.website) {
                      setCompanyServerErrors((p) => ({
                        ...p,
                        website: undefined,
                      }));
                    }
                  }}
                  placeholder="Website công ty (ví dụ: https://fptsoftware.com)"
                  className={`w-full rounded-lg border bg-white px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 sm:max-w-sm ${
                    activeCompanyErrors.website
                      ? "border-rose-500 ring-rose-500/15"
                      : "border-amber-200 focus:border-brand focus:ring-brand/10"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => autofillCompanyMutation.mutate()}
                  disabled={
                    !newCompanyWebsite.trim() ||
                    autofillCompanyMutation.isPending
                  }
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-60"
                >
                  {autofillCompanyMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="h-3.5 w-3.5" />
                  )}
                  Lấy thông tin từ website
                </button>
                <button
                  type="button"
                  onClick={handleCreateCompany}
                  disabled={createCompanyMutation.isPending}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
                >
                  {createCompanyMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  Tạo công ty mới
                </button>
              </div>
              {activeCompanyErrors.website && (
                <div className="pl-5">
                  {renderFieldError(activeCompanyErrors.website)}
                </div>
              )}

              {/* Hộp báo lỗi chi tiết của phần Tạo công ty */}
              {companyErrorEntries.length > 0 && (
                <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900">
                  <p className="flex items-center gap-1.5 font-bold text-rose-800">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                    Không thể tạo hồ sơ công ty — vui lòng sửa {companyErrorEntries.length} mục sau:
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5">
                    {companyErrorEntries.map(([field, msg]) => (
                      <li key={field}>
                        <button
                          type="button"
                          onClick={() => scrollToField(`company-field-${field}`)}
                          className="text-left hover:underline"
                        >
                          <strong className="text-rose-800">
                            {COMPANY_FIELD_LABELS[field] || field}:
                          </strong>{" "}
                          {msg}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Xem trước và chỉnh sửa hồ sơ công ty trước khi tạo */}
              <div className="space-y-3 rounded-xl border border-amber-200 bg-white p-3 text-ink">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-ink">
                    Hồ sơ công ty sẽ tạo
                  </p>
                  {companyProfileLoaded && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Đã lấy từ website
                    </span>
                  )}
                </div>

                <div className="flex items-start gap-3">
                  {companyForm.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={companyForm.logoUrl}
                      alt={companyForm.name || "Logo công ty"}
                      className="h-14 w-14 shrink-0 rounded-xl border border-line object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-line bg-canvas">
                      <Building2 className="h-6 w-6 text-muted" />
                    </div>
                  )}
                  <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
                    <div id="company-field-name" className="sm:col-span-2">
                      <label className={labelClass}>
                        <span>
                          Tên công ty <span className="text-rose-500">*</span>
                        </span>
                        {renderCharCounter(
                          companyForm.name ?? draft.companyName,
                          COMPANY_LIMITS.name!,
                          () =>
                            updateCompanyFormField({
                              name: (companyForm.name ?? draft.companyName ?? "")
                                .trim()
                                .slice(0, COMPANY_LIMITS.name!),
                            }),
                        )}
                      </label>
                      <input
                        value={companyForm.name ?? ""}
                        onChange={(event) =>
                          updateCompanyFormField({ name: event.target.value })
                        }
                        className={
                          activeCompanyErrors.name
                            ? errorInputClass
                            : normalInputClass
                        }
                      />
                      {renderFieldError(activeCompanyErrors.name)}
                    </div>

                    <div id="company-field-industry">
                      <label className={labelClass}>
                        <span>Lĩnh vực</span>
                        {renderCharCounter(
                          companyForm.industry,
                          COMPANY_LIMITS.industry!,
                          () =>
                            updateCompanyFormField({
                              industry: (companyForm.industry ?? "")
                                .trim()
                                .slice(0, COMPANY_LIMITS.industry!),
                            }),
                        )}
                      </label>
                      <input
                        value={companyForm.industry ?? ""}
                        onChange={(event) =>
                          updateCompanyFormField({
                            industry: event.target.value,
                          })
                        }
                        className={
                          activeCompanyErrors.industry
                            ? errorInputClass
                            : normalInputClass
                        }
                      />
                      {renderFieldError(activeCompanyErrors.industry)}
                    </div>

                    <div id="company-field-location">
                      <label className={labelClass}>
                        <span>Địa điểm</span>
                        {renderCharCounter(
                          companyForm.location,
                          COMPANY_LIMITS.location!,
                          () =>
                            updateCompanyFormField({
                              location: (companyForm.location ?? "")
                                .trim()
                                .slice(0, COMPANY_LIMITS.location!),
                            }),
                        )}
                      </label>
                      <input
                        value={companyForm.location ?? ""}
                        onChange={(event) =>
                          updateCompanyFormField({
                            location: event.target.value,
                          })
                        }
                        className={
                          activeCompanyErrors.location
                            ? errorInputClass
                            : normalInputClass
                        }
                      />
                      {renderFieldError(activeCompanyErrors.location)}
                    </div>
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <div id="company-field-companySize">
                    <label className={labelClass}>
                      <span>Quy mô nhân sự</span>
                      {renderCharCounter(
                        companyForm.companySize,
                        COMPANY_LIMITS.companySize!,
                        () =>
                          updateCompanyFormField({
                            companySize: (companyForm.companySize ?? "")
                              .trim()
                              .slice(0, COMPANY_LIMITS.companySize!),
                          }),
                      )}
                    </label>
                    <input
                      value={companyForm.companySize ?? ""}
                      onChange={(event) =>
                        updateCompanyFormField({
                          companySize: event.target.value,
                        })
                      }
                      placeholder="Ví dụ: 51-200 nhân viên"
                      className={
                        activeCompanyErrors.companySize
                          ? errorInputClass
                          : normalInputClass
                      }
                    />
                    {renderFieldError(activeCompanyErrors.companySize)}
                  </div>

                  <div id="company-field-foundedYear">
                    <label className={labelClass}>
                      <span>Năm thành lập</span>
                    </label>
                    <input
                      type="number"
                      value={companyForm.foundedYear ?? ""}
                      onChange={(event) =>
                        updateCompanyFormField({
                          foundedYear: event.target.value
                            ? Number(event.target.value)
                            : undefined,
                        })
                      }
                      placeholder="Ví dụ: 2015"
                      className={
                        activeCompanyErrors.foundedYear
                          ? errorInputClass
                          : normalInputClass
                      }
                    />
                    {renderFieldError(activeCompanyErrors.foundedYear)}
                  </div>

                  <div id="company-field-phone">
                    <label className={labelClass}>
                      <span>Số điện thoại</span>
                      {renderCharCounter(
                        companyForm.phone,
                        COMPANY_LIMITS.phone!,
                        () =>
                          updateCompanyFormField({
                            phone: (companyForm.phone ?? "")
                              .trim()
                              .slice(0, COMPANY_LIMITS.phone!),
                          }),
                      )}
                    </label>
                    <input
                      value={companyForm.phone ?? ""}
                      onChange={(event) =>
                        updateCompanyFormField({ phone: event.target.value })
                      }
                      className={
                        activeCompanyErrors.phone
                          ? errorInputClass
                          : normalInputClass
                      }
                    />
                    {renderFieldError(activeCompanyErrors.phone)}
                  </div>

                  <div id="company-field-email">
                    <label className={labelClass}>
                      <span>Email liên hệ</span>
                      {renderCharCounter(
                        companyForm.email,
                        COMPANY_LIMITS.email!,
                        () =>
                          updateCompanyFormField({
                            email: (companyForm.email ?? "")
                              .trim()
                              .slice(0, COMPANY_LIMITS.email!),
                          }),
                      )}
                    </label>
                    <input
                      value={companyForm.email ?? ""}
                      onChange={(event) =>
                        updateCompanyFormField({ email: event.target.value })
                      }
                      className={
                        activeCompanyErrors.email
                          ? errorInputClass
                          : normalInputClass
                      }
                    />
                    {renderFieldError(activeCompanyErrors.email)}
                  </div>
                </div>

                <div id="company-field-logoUrl">
                  <label className={labelClass}>
                    <span>Logo URL</span>
                  </label>
                  <input
                    value={companyForm.logoUrl ?? ""}
                    onChange={(event) =>
                      updateCompanyFormField({ logoUrl: event.target.value })
                    }
                    placeholder="https://..."
                    className={
                      activeCompanyErrors.logoUrl
                        ? errorInputClass
                        : normalInputClass
                    }
                  />
                  {renderFieldError(activeCompanyErrors.logoUrl)}
                </div>

                <div id="company-field-description">
                  <label className={labelClass}>
                    <span>Giới thiệu công ty</span>
                  </label>
                  <textarea
                    rows={3}
                    value={companyForm.description ?? ""}
                    onChange={(event) =>
                      updateCompanyFormField({
                        description: event.target.value,
                      })
                    }
                    placeholder="Giới thiệu ngắn về doanh nghiệp, lĩnh vực hoạt động..."
                    className={
                      activeCompanyErrors.description
                        ? errorInputClass
                        : normalInputClass
                    }
                  />
                  {renderFieldError(activeCompanyErrors.description)}
                </div>

                <details className="rounded-lg border border-line bg-canvas/60 px-3 py-2">
                  <summary className="cursor-pointer text-xs font-semibold text-ink-soft">
                    Văn hóa &amp; phúc lợi (không bắt buộc)
                  </summary>
                  <div className="mt-2 space-y-2">
                    <div>
                      <label className={labelClass}>
                        <span>Văn hóa doanh nghiệp</span>
                      </label>
                      <textarea
                        rows={2}
                        value={companyForm.culture ?? ""}
                        onChange={(event) =>
                          updateCompanyFormField({
                            culture: event.target.value,
                          })
                        }
                        className={normalInputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>
                        <span>Phúc lợi</span>
                      </label>
                      <textarea
                        rows={2}
                        value={companyForm.benefits ?? ""}
                        onChange={(event) =>
                          updateCompanyFormField({
                            benefits: event.target.value,
                          })
                        }
                        className={normalInputClass}
                      />
                    </div>
                  </div>
                </details>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] leading-relaxed text-emerald-800">
              <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Tin sẽ được lưu vào công ty{" "}
                <strong>{matchedCompany.name}</strong>. Nếu chưa đúng, đổi lại ở
                ô chọn công ty bên dưới.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div id="job-field-title" className="sm:col-span-2">
              <label className={labelClass}>
                <span>
                  Tiêu đề tin tuyển dụng <span className="text-rose-500">*</span>
                </span>
                {renderCharCounter(draft.title, JOB_LIMITS.title!, () =>
                  updateDraft({
                    title: draft.title.trim().slice(0, JOB_LIMITS.title!),
                  }),
                )}
              </label>
              <input
                value={draft.title}
                onChange={(event) => updateDraft({ title: event.target.value })}
                className={
                  activeJobErrors.title ? errorInputClass : normalInputClass
                }
              />
              {renderFieldError(activeJobErrors.title)}
            </div>

            <div
              id="job-field-companyId"
              className={
                activeJobErrors.companyId
                  ? "rounded-xl border border-rose-400 bg-rose-50/30 p-2.5"
                  : ""
              }
            >
              <label className={labelClass}>
                <span>
                  Công ty trong hệ thống <span className="text-rose-500">*</span>
                </span>
              </label>
              <CompanyCombobox
                companies={companies}
                value={companyId}
                onChange={(nextId) => {
                  setCompanyId(nextId);
                  if (jobServerErrors.companyId) {
                    setJobServerErrors((p) => ({
                      ...p,
                      companyId: undefined,
                    }));
                  }
                }}
                placeholder="— Chọn công ty —"
              />
              <p className="mt-1 text-[10px] text-muted">
                Gõ để tìm nhanh theo tên, website hoặc địa điểm.
              </p>
              {renderFieldError(activeJobErrors.companyId)}
            </div>

            <div id="job-field-companyName">
              <label className={labelClass}>
                <span>Tên công ty trên trang gốc</span>
              </label>
              <input
                value={draft.companyName}
                onChange={(event) =>
                  updateDraft({ companyName: event.target.value })
                }
                className={
                  activeJobErrors.companyName
                    ? errorInputClass
                    : normalInputClass
                }
              />
              {renderFieldError(activeJobErrors.companyName)}
            </div>

            <div id="job-field-location">
              <label className={labelClass}>
                <span>Địa điểm</span>
                {renderCharCounter(draft.location, JOB_LIMITS.location!, () =>
                  updateDraft({
                    location: draft.location
                      .trim()
                      .slice(0, JOB_LIMITS.location!),
                  }),
                )}
              </label>
              <input
                value={draft.location}
                onChange={(event) =>
                  updateDraft({ location: event.target.value })
                }
                className={
                  activeJobErrors.location ? errorInputClass : normalInputClass
                }
              />
              {renderFieldError(activeJobErrors.location)}
            </div>

            <div id="job-field-workMode">
              <label className={labelClass}>
                <span>Hình thức làm việc</span>
                {renderCharCounter(draft.workMode, JOB_LIMITS.workMode!, () =>
                  updateDraft({
                    workMode: draft.workMode
                      .trim()
                      .slice(0, JOB_LIMITS.workMode!),
                  }),
                )}
              </label>
              <input
                value={draft.workMode}
                onChange={(event) =>
                  updateDraft({ workMode: event.target.value })
                }
                placeholder="Toàn thời gian / Remote / Hybrid..."
                className={
                  activeJobErrors.workMode ? errorInputClass : normalInputClass
                }
              />
              {renderFieldError(activeJobErrors.workMode)}
            </div>

            <div id="job-field-level">
              <label className={labelClass}>
                <span>Cấp bậc</span>
                {renderCharCounter(draft.level, JOB_LIMITS.level!, () =>
                  updateDraft({
                    level: draft.level.trim().slice(0, JOB_LIMITS.level!),
                  }),
                )}
              </label>
              <input
                value={draft.level}
                onChange={(event) => updateDraft({ level: event.target.value })}
                className={
                  activeJobErrors.level ? errorInputClass : normalInputClass
                }
              />
              {renderFieldError(activeJobErrors.level)}
            </div>

            <div id="job-field-experience">
              <label className={labelClass}>
                <span>Kinh nghiệm</span>
                {renderCharCounter(
                  draft.experience,
                  JOB_LIMITS.experience!,
                  () =>
                    updateDraft({
                      experience: draft.experience
                        .trim()
                        .slice(0, JOB_LIMITS.experience!),
                    }),
                )}
              </label>
              <input
                value={draft.experience}
                onChange={(event) =>
                  updateDraft({ experience: event.target.value })
                }
                className={
                  activeJobErrors.experience
                    ? errorInputClass
                    : normalInputClass
                }
              />
              {renderFieldError(activeJobErrors.experience)}
            </div>

            <div id="job-field-education">
              <label className={labelClass}>
                <span>Học vấn</span>
                {renderCharCounter(draft.education, JOB_LIMITS.education!, () =>
                  updateDraft({
                    education: draft.education
                      .trim()
                      .slice(0, JOB_LIMITS.education!),
                  }),
                )}
              </label>
              <input
                value={draft.education}
                onChange={(event) =>
                  updateDraft({ education: event.target.value })
                }
                className={
                  activeJobErrors.education ? errorInputClass : normalInputClass
                }
              />
              {renderFieldError(activeJobErrors.education)}
            </div>

            <div id="job-field-category">
              <label className={labelClass}>
                <span>Ngành nghề</span>
              </label>
              <select
                value={draft.category}
                onChange={(event) =>
                  updateDraft({ category: event.target.value })
                }
                className={
                  activeJobErrors.category ? errorInputClass : normalInputClass
                }
              >
                <option value="">— Tự động phân loại —</option>
                {JOB_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {renderFieldError(activeJobErrors.category)}
            </div>

            <div id="job-field-salaryMin">
              <label className={labelClass}>
                <span>Lương tối thiểu (VND)</span>
              </label>
              <input
                type="number"
                min={0}
                value={draft.salaryMin ?? ""}
                onChange={(event) =>
                  updateDraft({
                    salaryMin: event.target.value
                      ? Number(event.target.value)
                      : null,
                  })
                }
                className={
                  activeJobErrors.salaryMin ? errorInputClass : normalInputClass
                }
              />
              {renderFieldError(activeJobErrors.salaryMin)}
            </div>

            <div id="job-field-salaryMax">
              <label className={labelClass}>
                <span>Lương tối đa (VND)</span>
              </label>
              <input
                type="number"
                min={0}
                value={draft.salaryMax ?? ""}
                onChange={(event) =>
                  updateDraft({
                    salaryMax: event.target.value
                      ? Number(event.target.value)
                      : null,
                  })
                }
                className={
                  activeJobErrors.salaryMax ? errorInputClass : normalInputClass
                }
              />
              {renderFieldError(activeJobErrors.salaryMax)}
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-ink-soft">
              <input
                type="checkbox"
                checked={draft.negotiable}
                onChange={(event) =>
                  updateDraft({ negotiable: event.target.checked })
                }
                className="h-4 w-4 rounded border-line text-brand"
              />
              Lương thỏa thuận
            </label>

            <div id="job-field-skills" className="sm:col-span-2">
              <label className={labelClass}>
                <span>Kỹ năng (phân tách bằng dấu phẩy)</span>
              </label>
              <input
                value={skillsText}
                onChange={(event) => setSkillsText(event.target.value)}
                className={
                  activeJobErrors.skills ? errorInputClass : normalInputClass
                }
              />
              {renderFieldError(activeJobErrors.skills)}
            </div>

            <div id="job-field-description" className="sm:col-span-2">
              <label className={labelClass}>
                <span>
                  Mô tả công việc <span className="text-rose-500">*</span>
                </span>
              </label>
              <div className="flex items-center gap-2">
                <textarea
                  rows={6}
                  value={draft.description}
                  onChange={(event) =>
                    updateDraft({ description: event.target.value })
                  }
                  className={`${
                    activeJobErrors.description
                      ? errorInputClass
                      : normalInputClass
                  } flex-1 resize-y`}
                />
                <button
                  type="button"
                  onClick={() => handleFormat("description")}
                  disabled={formattingField === "description"}
                  title="Làm đẹp mô tả công việc bằng AI"
                  className="shrink-0 rounded-lg border border-line bg-white px-2 py-2 text-sm hover:bg-muted disabled:opacity-50"
                >
                  {formattingField === "description" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              {renderFieldError(activeJobErrors.description)}
            </div>

            <div id="job-field-requirements" className="sm:col-span-2">
              <label className={labelClass}>
                <span>Yêu cầu ứng viên</span>
              </label>
              <div className="flex items-center gap-2">
                <textarea
                  rows={4}
                  value={draft.requirements}
                  onChange={(event) =>
                    updateDraft({ requirements: event.target.value })
                  }
                  className={`${
                    activeJobErrors.requirements
                      ? errorInputClass
                      : normalInputClass
                  } flex-1 resize-y`}
                />
                <button
                  type="button"
                  onClick={() => handleFormat("requirements")}
                  disabled={formattingField === "requirements"}
                  title="Làm đẹp yêu cầu ứng viên bằng AI"
                  className="shrink-0 rounded-lg border border-line bg-white px-2 py-2 text-sm hover:bg-muted disabled:opacity-50"
                >
                  {formattingField === "requirements" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              {renderFieldError(activeJobErrors.requirements)}
            </div>

            <div id="job-field-benefits" className="sm:col-span-2">
              <label className={labelClass}>
                <span>Phúc lợi</span>
              </label>
              <div className="flex items-center gap-2">
                <textarea
                  rows={3}
                  value={draft.benefits}
                  onChange={(event) =>
                    updateDraft({ benefits: event.target.value })
                  }
                  className={`${
                    activeJobErrors.benefits
                      ? errorInputClass
                      : normalInputClass
                  } flex-1 resize-y`}
                />
                <button
                  type="button"
                  onClick={() => handleFormat("benefits")}
                  disabled={formattingField === "benefits"}
                  title="Làm đẹp phúc lợi bằng AI"
                  className="shrink-0 rounded-lg border border-line bg-white px-2 py-2 text-sm hover:bg-muted disabled:opacity-50"
                >
                  {formattingField === "benefits" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              {renderFieldError(activeJobErrors.benefits)}
            </div>
          </div>

          {/* Tổng hợp các mục đang bị lỗi ngay trên nút Lưu tin tuyển dụng */}
          {jobErrorEntries.length > 0 && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-xs text-rose-900">
              <p className="flex items-center gap-1.5 font-bold text-rose-800">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                Phát hiện {jobErrorEntries.length} mục cần kiểm tra hoặc sửa lại
                trước khi lưu:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {jobErrorEntries.map(([field, msg]) => (
                  <li key={field}>
                    <button
                      type="button"
                      onClick={() => scrollToField(`job-field-${field}`)}
                      className="text-left hover:underline"
                    >
                      <strong className="text-rose-800">
                        {JOB_FIELD_LABELS[field] || field}:
                      </strong>{" "}
                      {msg}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-muted">
              Nguồn: {draft.sourceUrl || url}
              {draft.provider ? ` · AI: ${draft.provider}` : ""}
            </p>
            <button
              type="button"
              onClick={handleSave}
              disabled={saveMutation.isPending || !!result}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
            >
              {saveMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : result ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {result ? "Đã lưu tin này" : "Lưu tin tuyển dụng"}
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-900">
            <CheckCircle2 className="h-4 w-4" />
            Đã tạo tin tuyển dụng
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-emerald-800">
            <span className="font-semibold">{result.title}</span> tại{" "}
            {result.companyName} đã được lưu và hiển thị công khai.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Link
              href="/admin/jobs"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
            >
              <Briefcase className="h-3.5 w-3.5" /> Danh sách tin tuyển dụng
            </Link>
            <Link
              href={jobPath({ id: result.id, title: result.title })}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
            >
              Xem tin công khai <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
