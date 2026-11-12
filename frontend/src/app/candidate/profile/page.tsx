"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { ChangePasswordCard } from "@/components/auth/ChangePasswordCard";
import {
  SeekerProfile,
  SeekerProfileRequest,
  FileUploadResponse,
  ProfileLanguageItem,
  ProfileExperienceItem,
  ProfileProjectItem,
} from "@/types/candidate";
import { JOB_CATEGORIES } from "@/lib/job-categories";
import { getApiErrorMessage } from "@/lib/api-error";
import { initials } from "@/lib/format";
import type { User as AccountUser } from "@/types/auth";
import type { CvSummary } from "@/types/cv";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useLanguage } from "@/context/LanguageContext";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import {
  User,
  Briefcase,
  Phone,
  FileText,
  Upload,
  CheckCircle2,
  X,
  ExternalLink,
  Loader2,
  Sparkles,
  Lightbulb,
  Mail,
  ArrowRight,
  Camera,
  GraduationCap,
  Target,
  FolderKanban,
  Plus,
  Trash2,
  MapPin,
} from "lucide-react";

type FieldErrors = Partial<
  Record<"fullName" | "phone" | "title" | "bio" | "resumeUrl", string>
>;

const PHONE_PATTERN = /^[0-9+\s().-]{9,20}$/;
const URL_PATTERN = /^https?:\/\/.+/i;

type ProfileTranslator = ReturnType<typeof useTranslations<"candidateProfile">>;

const getEnglishCerts = (t: ProfileTranslator) => [
  { value: "Không có", label: t("certNone") },
  { value: "Giao tiếp cơ bản", label: t("certBasic") },
  { value: "Giao tiếp thành thạo", label: t("certFluent") },
  { value: "TOEIC 450 - 550", label: "TOEIC 450 - 550" },
  { value: "TOEIC 550 - 650", label: "TOEIC 550 - 650" },
  { value: "TOEIC 650 - 800", label: "TOEIC 650 - 800" },
  { value: "TOEIC 800+", label: "TOEIC 800+" },
  { value: "IELTS 5.5", label: "IELTS 5.5" },
  { value: "IELTS 6.0", label: "IELTS 6.0" },
  { value: "IELTS 6.5", label: "IELTS 6.5" },
  { value: "IELTS 7.0+", label: "IELTS 7.0+" },
  { value: "TOEFL iBT", label: "TOEFL iBT" },
  { value: "B1 / B2", label: "B1 / B2" },
];

const getKoreanCerts = (t: ProfileTranslator) => [
  { value: "Không có", label: t("certNone") },
  { value: "Giao tiếp cơ bản", label: t("certBasic") },
  { value: "Giao tiếp thành thạo", label: t("certFluent") },
  { value: "TOPIK I - Cấp 1", label: "TOPIK I - Cấp 1" },
  { value: "TOPIK I - Cấp 2", label: "TOPIK I - Cấp 2" },
  { value: "TOPIK II - Cấp 3", label: "TOPIK II - Cấp 3" },
  { value: "TOPIK II - Cấp 4", label: "TOPIK II - Cấp 4" },
  { value: "TOPIK II - Cấp 5", label: "TOPIK II - Cấp 5" },
  { value: "TOPIK II - Cấp 6", label: "TOPIK II - Cấp 6" },
];

const getExperienceMonthOptions = (t: ProfileTranslator) => [
  { value: "Chưa có kinh nghiệm", label: t("noExpOption") },
  { value: "Dưới 6 tháng", label: t("expUnder6m") },
  { value: "6 - 12 tháng", label: t("exp6to12m") },
  { value: "12 - 24 tháng (1 - 2 năm)", label: t("exp12to24m") },
  { value: "24 - 36 tháng (2 - 3 năm)", label: t("exp24to36m") },
  { value: "36 - 60 tháng (3 - 5 năm)", label: t("exp36to60m") },
  { value: "Trên 60 tháng (> 5 năm)", label: t("expOver60m") },
];

const getWorkModes = (t: ProfileTranslator) => [
  { value: "ALL", label: t("workModeAll") },
  { value: "REMOTE", label: t("workModeRemote") },
  { value: "ONSITE", label: t("workModeOnsite") },
];

const inputClass =
  "w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm text-ink focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none";
const labelClass = "mb-1 block text-xs font-semibold text-ink-soft";

function splitSkills(input: string): string[] {
  const unique: string[] = [];
  input
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .forEach((item) => {
      if (!unique.some((s) => s.toLowerCase() === item.toLowerCase())) {
        unique.push(item);
      }
    });
  return unique;
}

function CandidateProfileForm({
  initialProfile,
}: {
  initialProfile: SeekerProfile;
}) {
  const t = useTranslations("candidateProfile");
  const { locale } = useLanguage();
  const englishCerts = useMemo(() => getEnglishCerts(t), [t]);
  const koreanCerts = useMemo(() => getKoreanCerts(t), [t]);
  const experienceMonthOptions = useMemo(() => getExperienceMonthOptions(t), [t]);
  const workModes = useMemo(() => getWorkModes(t), [t]);
  const { user, updateUser } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const aiFileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // 1. Thông tin cơ bản
  const [fullName, setFullName] = useState(
    initialProfile.fullName || user?.fullName || "",
  );
  const [phone, setPhone] = useState(initialProfile.phone || "");
  const [location, setLocation] = useState(initialProfile.location || "");
  const [title, setTitle] = useState(initialProfile.title || "");
  const [bio, setBio] = useState(initialProfile.bio || "");
  const [skillsText, setSkillsText] = useState(
    (initialProfile.skills || []).join(", "),
  );
  const [resumeUrl, setResumeUrl] = useState(initialProfile.resumeUrl || "");

  // 2. Học vấn & Ngoại ngữ
  const [university, setUniversity] = useState(
    initialProfile.university || "",
  );
  const [major, setMajor] = useState(initialProfile.major || "");
  const [graduationYear, setGraduationYear] = useState(
    initialProfile.graduationYear ? String(initialProfile.graduationYear) : "",
  );
  const [gpa, setGpa] = useState(initialProfile.gpa || "");
  const [englishCert, setEnglishCert] = useState(
    initialProfile.englishCert || "",
  );
  const [koreanCert, setKoreanCert] = useState(
    initialProfile.koreanCert || "",
  );
  const [otherLanguages, setOtherLanguages] = useState<ProfileLanguageItem[]>(
    initialProfile.otherLanguages || [],
  );

  // 3. Điều kiện mong muốn
  const [desiredPosition, setDesiredPosition] = useState(
    initialProfile.desiredPosition || "",
  );
  const [jobCategory, setJobCategory] = useState(
    initialProfile.jobCategory || "",
  );
  const [experienceMonths, setExperienceMonths] = useState(
    initialProfile.experienceMonths || "",
  );
  const [currentSalary, setCurrentSalary] = useState(
    initialProfile.currentSalary || "",
  );
  const [workMode, setWorkMode] = useState(initialProfile.workMode || "ALL");

  // 4 & 5. Kinh nghiệm & Dự án
  const [experiences, setExperiences] = useState<ProfileExperienceItem[]>(
    initialProfile.experiences || [],
  );
  const [projects, setProjects] = useState<ProfileProjectItem[]>(
    initialProfile.projects || [],
  );

  // Upload & UI state
  const [savedProfile, setSavedProfile] =
    useState<SeekerProfile>(initialProfile);
  const [hasPendingAiAutofill, setHasPendingAiAutofill] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isAiAutofilling, setIsAiAutofilling] = useState(false);
  const [isDraggingCv, setIsDraggingCv] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);
  const [selectedTemplateCvId, setSelectedTemplateCvId] = useState("");
  const [isSyncingCv, setIsSyncingCv] = useState(false);
  const [isClearingResume, setIsClearingResume] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const cvsQuery = useQuery<CvSummary[]>({
    queryKey: ["cvs"],
    queryFn: async () => {
      const res = await api.get<CvSummary[]>("/cv");
      return res.data;
    },
    retry: false,
  });

  const parsedSkills = useMemo(() => splitSkills(skillsText), [skillsText]);

  const completion = useMemo(() => {
    const checks = [
      { label: t("checkFullNameLocation"), done: fullName.trim().length >= 2 },
      { label: t("checkTitleBio"), done: title.trim().length > 0 && bio.trim().length >= 20 },
      { label: t("checkSkillsSpecific"), done: parsedSkills.length > 0 },
      {
        label: t("checkEduLang"),
        done: university.trim().length > 0 || major.trim().length > 0 || !!englishCert,
      },
      {
        label: t("checkPreferences"),
        done: desiredPosition.trim().length > 0 || !!jobCategory,
      },
      {
        label: t("checkExpProjCv"),
        done: experiences.length > 0 || projects.length > 0 || !!resumeUrl,
      },
    ];
    const done = checks.filter((item) => item.done).length;
    return {
      checks,
      done,
      total: checks.length,
      percent: Math.round((done / checks.length) * 100),
    };
  }, [
    fullName,
    title,
    bio,
    parsedSkills.length,
    university,
    major,
    englishCert,
    desiredPosition,
    jobCategory,
    experiences.length,
    projects.length,
    resumeUrl,
  ]);

  const applyServerProfileToState = (data: SeekerProfile) => {
    if (data.fullName) setFullName(data.fullName);
    if (data.phone) setPhone(data.phone);
    if (data.location) setLocation(data.location);
    if (data.title) setTitle(data.title);
    if (data.bio) setBio(data.bio);
    if (data.resumeUrl) setResumeUrl(data.resumeUrl);
    if (data.skills && data.skills.length > 0) {
      setSkillsText(data.skills.join(", "));
    }
    if (data.university) setUniversity(data.university);
    if (data.major) setMajor(data.major);
    if (data.graduationYear) setGraduationYear(String(data.graduationYear));
    if (data.gpa) setGpa(data.gpa);
    if (data.englishCert) setEnglishCert(data.englishCert);
    if (data.koreanCert) setKoreanCert(data.koreanCert);
    if (data.otherLanguages && data.otherLanguages.length > 0) {
      setOtherLanguages(data.otherLanguages);
    }
    if (data.desiredPosition) setDesiredPosition(data.desiredPosition);
    if (data.jobCategory) setJobCategory(data.jobCategory);
    if (data.experienceMonths) setExperienceMonths(data.experienceMonths);
    if (data.currentSalary) setCurrentSalary(data.currentSalary);
    if (data.workMode) setWorkMode(data.workMode);
    if (data.experiences && data.experiences.length > 0) {
      setExperiences(data.experiences);
    }
    if (data.projects && data.projects.length > 0) {
      setProjects(data.projects);
    }
  };

  const resetToSavedProfile = () => {
    setFullName(savedProfile.fullName || user?.fullName || "");
    setPhone(savedProfile.phone || user?.phone || "");
    setLocation(savedProfile.location || "");
    setTitle(savedProfile.title || "");
    setBio(savedProfile.bio || "");
    setResumeUrl(savedProfile.resumeUrl || "");
    setSkillsText((savedProfile.skills || []).join(", "));
    setUniversity(savedProfile.university || "");
    setMajor(savedProfile.major || "");
    setGraduationYear(
      savedProfile.graduationYear ? String(savedProfile.graduationYear) : "",
    );
    setGpa(savedProfile.gpa || "");
    setEnglishCert(savedProfile.englishCert || "");
    setKoreanCert(savedProfile.koreanCert || "");
    setOtherLanguages(savedProfile.otherLanguages || []);
    setDesiredPosition(savedProfile.desiredPosition || "");
    setJobCategory(savedProfile.jobCategory || "");
    setExperienceMonths(savedProfile.experienceMonths || "");
    setCurrentSalary(savedProfile.currentSalary || "");
    setWorkMode(savedProfile.workMode || "ALL");
    setExperiences(savedProfile.experiences || []);
    setProjects(savedProfile.projects || []);
    setHasPendingAiAutofill(false);
    setErrors({});
    toast.info(t("revertedToLastSaved"));
  };

  const buildPayload = (overrideResumeUrl?: string): SeekerProfileRequest => {
    const yearNum = graduationYear.trim()
      ? Number(graduationYear.trim())
      : null;
    return {
      fullName: fullName.trim(),
      phone: phone.trim(),
      location: location.trim(),
      title: title.trim(),
      bio: bio.trim(),
      resumeUrl: (overrideResumeUrl ?? resumeUrl).trim(),
      skills: parsedSkills,
      university: university.trim(),
      major: major.trim(),
      graduationYear:
        yearNum && yearNum >= 1970 && yearNum <= 2035 ? yearNum : null,
      gpa: gpa.trim(),
      englishCert: englishCert.trim(),
      koreanCert: koreanCert.trim(),
      otherLanguages: otherLanguages.filter(
        (item) => item.language.trim() || item.certificate.trim(),
      ),
      desiredPosition: desiredPosition.trim(),
      jobCategory: jobCategory.trim(),
      experienceMonths: experienceMonths.trim(),
      currentSalary: currentSalary.trim(),
      workMode,
      experiences: experiences.filter(
        (item) =>
          item.company.trim() ||
          item.position.trim() ||
          item.description.trim(),
      ),
      projects: projects.filter(
        (item) => item.name.trim() || item.description.trim(),
      ),
    };
  };

  const isDirty = useMemo(() => {
    if (hasPendingAiAutofill) return true;
    const savedSkills = (savedProfile.skills || []).join(", ");
    return (
      fullName.trim() !== (savedProfile.fullName || user?.fullName || "").trim() ||
      phone.trim() !== (savedProfile.phone || user?.phone || "").trim() ||
      location.trim() !== (savedProfile.location || "").trim() ||
      title.trim() !== (savedProfile.title || "").trim() ||
      bio.trim() !== (savedProfile.bio || "").trim() ||
      resumeUrl.trim() !== (savedProfile.resumeUrl || "").trim() ||
      parsedSkills.join(", ") !== splitSkills(savedSkills).join(", ") ||
      university.trim() !== (savedProfile.university || "").trim() ||
      major.trim() !== (savedProfile.major || "").trim() ||
      graduationYear.trim() !==
        (savedProfile.graduationYear
          ? String(savedProfile.graduationYear)
          : "") ||
      gpa.trim() !== (savedProfile.gpa || "").trim() ||
      englishCert.trim() !== (savedProfile.englishCert || "").trim() ||
      koreanCert.trim() !== (savedProfile.koreanCert || "").trim() ||
      desiredPosition.trim() !== (savedProfile.desiredPosition || "").trim() ||
      jobCategory.trim() !== (savedProfile.jobCategory || "").trim() ||
      experienceMonths.trim() !== (savedProfile.experienceMonths || "").trim() ||
      currentSalary.trim() !== (savedProfile.currentSalary || "").trim() ||
      workMode !== (savedProfile.workMode || "ALL") ||
      JSON.stringify(otherLanguages) !==
        JSON.stringify(savedProfile.otherLanguages || []) ||
      JSON.stringify(experiences) !==
        JSON.stringify(savedProfile.experiences || []) ||
      JSON.stringify(projects) !== JSON.stringify(savedProfile.projects || [])
    );
  }, [
    hasPendingAiAutofill,
    savedProfile,
    user?.fullName,
    user?.phone,
    fullName,
    phone,
    location,
    title,
    bio,
    resumeUrl,
    parsedSkills,
    university,
    major,
    graduationYear,
    gpa,
    englishCert,
    koreanCert,
    desiredPosition,
    jobCategory,
    experienceMonths,
    currentSalary,
    workMode,
    otherLanguages,
    experiences,
    projects,
  ]);

  const validate = (payload: SeekerProfileRequest): FieldErrors => {
    const next: FieldErrors = {};
    if (!payload.fullName) next.fullName = t("errFullNameRequired");
    else if (payload.fullName.length < 2)
      next.fullName = t("errFullNameMin");
    else if (payload.fullName.length > 100)
      next.fullName = t("errFullNameMax");

    if (payload.phone && !PHONE_PATTERN.test(payload.phone)) {
      next.phone = t("errPhoneInvalid");
    }
    if (payload.title.length > 120) next.title = t("errTitleMax");
    if (payload.bio.length > 2000) next.bio = t("errBioMax");
    if (payload.resumeUrl && !URL_PATTERN.test(payload.resumeUrl)) {
      next.resumeUrl = t("errResumeUrlInvalid");
    }
    return next;
  };

  const updateProfileMutation = useMutation({
    mutationFn: async (payload: SeekerProfileRequest) => {
      const res = await api.put<SeekerProfile>("/candidate/profile", payload);
      return res.data;
    },
    onSuccess: (data, variables) => {
      setSavedProfile(data);
      setHasPendingAiAutofill(false);
      applyServerProfileToState(data);
      if (user) {
        updateUser({
          ...user,
          fullName: variables.fullName || user.fullName,
          phone: variables.phone || user.phone,
        });
      }
      queryClient.setQueryData(["candidate-profile", user?.id], data);
      queryClient.invalidateQueries({ queryKey: ["candidate-profile"] });
      toast.success(t("saveSuccessToast"));
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          t("saveErrorToast"),
        ),
      );
    },
  });

  const handleRemoveSkill = (skillToRemove: string) => {
    const next = parsedSkills.filter((skill) => skill !== skillToRemove);
    setSkillsText(next.join(", "));
  };

  const handleAiCvFileProcess = async (file: File) => {
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      toast.error(t("pdfOnlyToast"));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error(t("fileTooLarge10Toast"));
      return;
    }

    setIsAiAutofilling(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post<SeekerProfile>(
        "/candidate/profile/autofill-cv",
        formData,
      );
      const data = res.data;
      // Chỉ điền dữ liệu gợi ý vào biểu mẫu (Draft), KHÔNG tự động lưu vào DB
      applyServerProfileToState(data);
      setHasPendingAiAutofill(true);
      setErrors({});

      toast.success(
        t("aiAutofilledToast"),
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          t("aiParseFailedToast"),
        ),
      );
    } finally {
      setIsAiAutofilling(false);
    }
  };

  const handleAiFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    await handleAiCvFileProcess(file);
  };

  const handleCvDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDraggingCv(false);
    const file = event.dataTransfer.files?.[0];
    if (!file) return;
    await handleAiCvFileProcess(file);
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error(t("pdfOnlyToast"));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error(t("fileTooLarge10Toast"));
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post<FileUploadResponse>(
        "/storage/upload?folder=resumes",
        formData,
      );

      setResumeUrl(res.data.fileUrl);
      setErrors((current) => ({ ...current, resumeUrl: undefined }));
      toast.success(
        t("cvUploadedR2Notice"),
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          t("uploadErrorToast"),
        ),
      );
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleSyncTemplateCvToProfile = async () => {
    const targetId = selectedTemplateCvId || cvsQuery.data?.[0]?.id;
    if (!targetId) {
      toast.error(t("noCvInMyCvsToast"));
      return;
    }
    setIsSyncingCv(true);
    try {
      const res = await api.post<FileUploadResponse>(
        `/cv/${targetId}/sync-profile`,
      );
      setResumeUrl(res.data.fileUrl);
      setSavedProfile((prev) => ({ ...prev, resumeUrl: res.data.fileUrl }));
      await queryClient.invalidateQueries({ queryKey: ["candidate-profile"] });
      toast.success(
        t("cvSyncedR2Notice"),
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          t("cvSyncFromTemplateError"),
        ),
      );
    } finally {
      setIsSyncingCv(false);
    }
  };

  const handleClearResumeFromProfile = async () => {
    if (
      !window.confirm(
        t("confirmClearResume"),
      )
    ) {
      return;
    }
    setIsClearingResume(true);
    try {
      await api.delete("/candidate/profile/resume");
      setResumeUrl("");
      setSavedProfile((prev) => ({ ...prev, resumeUrl: "" }));
      await queryClient.invalidateQueries({ queryKey: ["candidate-profile"] });
      toast.success(t("clearResumeSuccess"));
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, t("clearResumeError")),
      );
    } finally {
      setIsClearingResume(false);
    }
  };

  const saveAvatar = async (nextAvatarUrl: string) => {
    if (!user) return;
    const res = await api.put<AccountUser>("/auth/me", {
      fullName: (user.fullName || initialProfile.fullName || "").trim(),
      phone: user.phone ?? initialProfile.phone ?? "",
      avatarUrl: nextAvatarUrl,
    });
    setAvatarUrl(res.data.avatarUrl ?? nextAvatarUrl);
    updateUser(res.data);
  };

  const handleAvatarFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      toast.error(t("avatarTypeToast"));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("avatarSizeToast"));
      return;
    }

    setIsAvatarUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const upload = await api.post<FileUploadResponse>(
        "/storage/upload?folder=avatars",
        formData,
      );
      await saveAvatar(upload.data.fileUrl);
      toast.success(t("avatarUpdatedToast"));
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, t("avatarUploadErrorToast")),
      );
    } finally {
      setIsAvatarUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setIsAvatarUploading(true);
    try {
      await saveAvatar("");
      toast.success(t("avatarRemovedToast"));
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, t("avatarRemoveErrorToast")),
      );
    } finally {
      setIsAvatarUploading(false);
    }
  };

  // Helpers cho danh sách Ngôn ngữ khác, Kinh nghiệm, Dự án
  const addOtherLanguage = () => {
    setOtherLanguages((prev) => [...prev, { language: "", certificate: "" }]);
  };

  const updateOtherLanguage = (
    index: number,
    patch: Partial<ProfileLanguageItem>,
  ) => {
    setOtherLanguages((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    );
  };

  const removeOtherLanguage = (index: number) => {
    setOtherLanguages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const addExperience = () => {
    setExperiences((prev) => [
      ...prev,
      {
        id: `exp-${Date.now()}-${prev.length}`,
        company: "",
        position: "",
        startDate: "",
        endDate: "",
        current: false,
        description: "",
      },
    ]);
  };

  const updateExperience = (
    index: number,
    patch: Partial<ProfileExperienceItem>,
  ) => {
    setExperiences((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    );
  };

  const removeExperience = (index: number) => {
    setExperiences((prev) => prev.filter((_, idx) => idx !== index));
  };

  const addProject = () => {
    setProjects((prev) => [
      ...prev,
      {
        id: `proj-${Date.now()}-${prev.length}`,
        name: "",
        role: "",
        technologies: "",
        link: "",
        description: "",
      },
    ]);
  };

  const updateProject = (
    index: number,
    patch: Partial<ProfileProjectItem>,
  ) => {
    setProjects((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    );
  };

  const removeProject = (index: number) => {
    setProjects((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const payload = buildPayload();
    const nextErrors = validate(payload);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error(t("checkFieldsToast"));
      return;
    }
    updateProfileMutation.mutate(payload);
  };

  return (
    <div className="cl-container py-6">
      {/* Header */}
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-strong">
          <User className="h-3.5 w-3.5" />
          {t("badge")}
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t("title")}
        </h1>
        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted sm:text-sm">
          {t("subtitle")}
        </p>
      </div>

      {/* AI tự động hoàn thiện hồ sơ từ CV */}
      <input
        type="file"
        ref={aiFileInputRef}
        onChange={handleAiFileChange}
        accept=".pdf,application/pdf"
        className="hidden"
      />
      <div
        onDragOver={(event) => {
          event.preventDefault();
          event.stopPropagation();
          if (!isDraggingCv) setIsDraggingCv(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setIsDraggingCv(false);
        }}
        onDrop={handleCvDrop}
        className={`mb-6 rounded-2xl border-2 border-dashed p-5 transition-all sm:p-6 ${
          isDraggingCv
            ? "border-brand bg-sky/70 shadow-sm"
            : "border-brand/30 bg-gradient-to-r from-brand-soft via-sky/40 to-white hover:border-brand/60"
        }`}
      >
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-sm">
              {isAiAutofilling ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Sparkles className="h-5 w-5" />
              )}
            </span>
            <div>
              <h2 className="text-base font-bold text-ink sm:text-lg">
                {t("aiBannerTitle")}
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
                {t("aiBannerDesc")}
              </p>
              <p className="mt-1 text-[11px] font-medium text-muted">
                {t("aiBannerHint")}
              </p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col items-stretch gap-2 sm:w-auto sm:items-end">
            <button
              type="button"
              onClick={() => aiFileInputRef.current?.click()}
              disabled={isAiAutofilling || isUploading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-strong disabled:opacity-60 sm:text-sm"
            >
              {isAiAutofilling ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t("aiAnalyzing")}
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  {t("aiUploadBtn")}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Form chính */}
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-2">
          {isDirty && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="text-sm font-bold text-amber-900">
                  {hasPendingAiAutofill
                    ? t("pendingAiNoticeTitle")
                    : t("dirtyNoticeTitle")}
                </p>
                <p className="mt-0.5 text-xs text-amber-800">
                  {t("pendingNoticeDescPre")}
                  <strong>{t("pendingNoticeDescSave")}</strong>
                  {t("pendingNoticeDescMid")}
                  <strong>{t("undoBtn")}</strong>
                  {t("pendingNoticeDescPost")}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={resetToSavedProfile}
                  disabled={updateProfileMutation.isPending}
                  className="rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 disabled:opacity-60"
                >
                  {t("undoBtn")}
                </button>
                <button
                  type="submit"
                  disabled={updateProfileMutation.isPending || isUploading}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-70"
                >
                  {updateProfileMutation.isPending && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {t("saveChanges")}
                </button>
              </div>
            </div>
          )}

          {/* 1. Thông tin cơ bản */}
          <section className="space-y-5 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
            <h2 className="flex items-center gap-2 border-b border-line pb-3 text-base font-bold text-ink">
              <User className="h-5 w-5 text-brand" />
              {t("generalInfo")}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fullName" className={labelClass}>
                  {t("fullNameLabel")} <span className="text-rose-500">*</span>
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  maxLength={100}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    if (errors.fullName)
                      setErrors((c) => ({ ...c, fullName: undefined }));
                  }}
                  placeholder={t("fullNamePlaceholder")}
                  aria-invalid={!!errors.fullName}
                  className={`${inputClass} ${
                    errors.fullName ? "border-rose-400 bg-rose-50/40" : ""
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className={labelClass}>
                  {t("phoneLabel")}
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    maxLength={20}
                    onChange={(event) => {
                      setPhone(event.target.value);
                      if (errors.phone)
                        setErrors((c) => ({ ...c, phone: undefined }));
                    }}
                    placeholder={t("phonePlaceholder")}
                    aria-invalid={!!errors.phone}
                    className={`${inputClass} pl-10 ${
                      errors.phone ? "border-rose-400 bg-rose-50/40" : ""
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
                <label htmlFor="location" className={labelClass}>
                  {t("locationLabel")}
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
                  <input
                    id="location"
                    type="text"
                    value={location}
                    maxLength={150}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder={t("locationPlaceholder")}
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="title" className={labelClass}>
                  {t("titleLabel")}
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  maxLength={120}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    if (errors.title)
                      setErrors((c) => ({ ...c, title: undefined }));
                  }}
                  placeholder={t("titlePlaceholder")}
                  aria-invalid={!!errors.title}
                  className={`${inputClass} ${
                    errors.title ? "border-rose-400 bg-rose-50/40" : ""
                  }`}
                />
                {errors.title && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="bio" className={labelClass}>
                  {t("bioLabel")}
                </label>
                <textarea
                  id="bio"
                  rows={4}
                  value={bio}
                  maxLength={2000}
                  onChange={(event) => {
                    setBio(event.target.value);
                    if (errors.bio)
                      setErrors((c) => ({ ...c, bio: undefined }));
                  }}
                  placeholder={t("bioPlaceholder")}
                  aria-invalid={!!errors.bio}
                  className={`${inputClass} resize-y ${
                    errors.bio ? "border-rose-400 bg-rose-50/40" : ""
                  }`}
                />
                <div className="mt-1 flex items-center justify-between">
                  {errors.bio ? (
                    <p className="text-xs font-medium text-rose-600">
                      {errors.bio}
                    </p>
                  ) : (
                    <span className="text-[11px] text-muted">
                      {t("bioHint")}
                    </span>
                  )}
                  <span className="text-[11px] text-muted">
                    {bio.length}/2000
                  </span>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="skills-text" className={labelClass}>
                  {t("skillsLabel")}
                </label>
                <input
                  id="skills-text"
                  type="text"
                  value={skillsText}
                  onChange={(event) => setSkillsText(event.target.value)}
                  placeholder={t("skillsPlaceholder")}
                  className={inputClass}
                />
                <p className="mt-1 text-[11px] text-muted">
                  {t("skillsCommaHint")}
                </p>

                {parsedSkills.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {parsedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-sky px-3 py-1 text-xs font-medium text-brand"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          className="rounded-full p-0.5 transition hover:bg-line hover:text-rose-600"
                          aria-label={t("removeSkillAria", { skill })}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 2. Học vấn & Ngoại ngữ */}
          <section className="space-y-5 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
            <h2 className="flex items-center gap-2 border-b border-line pb-3 text-base font-bold text-ink">
              <GraduationCap className="h-5 w-5 text-brand" />
              {t("educationSection")}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="university" className={labelClass}>
                  {t("universityLabel")}
                </label>
                <input
                  id="university"
                  type="text"
                  value={university}
                  maxLength={200}
                  onChange={(event) => setUniversity(event.target.value)}
                  placeholder={t("universityPlaceholder")}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="major" className={labelClass}>
                  {t("majorLabel")}
                </label>
                <input
                  id="major"
                  type="text"
                  value={major}
                  maxLength={200}
                  onChange={(event) => setMajor(event.target.value)}
                  placeholder={t("majorPlaceholder")}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="graduationYear" className={labelClass}>
                  {t("graduationYearLabel")}
                </label>
                <input
                  id="graduationYear"
                  type="number"
                  min={1970}
                  max={2035}
                  value={graduationYear}
                  onChange={(event) => setGraduationYear(event.target.value)}
                  placeholder={t("graduationYearPlaceholder")}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="gpa" className={labelClass}>
                  GPA
                </label>
                <input
                  id="gpa"
                  type="text"
                  value={gpa}
                  maxLength={30}
                  onChange={(event) => setGpa(event.target.value)}
                  placeholder="e.g. 3.8 / 4.0"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="englishCert" className={labelClass}>
                  {t("englishCertLabel")}
                </label>
                <select
                  id="englishCert"
                  value={englishCert}
                  onChange={(event) => setEnglishCert(event.target.value)}
                  className={inputClass}
                >
                  <option value="">{t("chooseCertDefault")}</option>
                  {englishCerts.map((cert) => (
                    <option key={cert.value} value={cert.value}>
                      {cert.label}
                    </option>
                  ))}
                  {englishCert && !englishCerts.some((c) => c.value === englishCert) && (
                    <option value={englishCert}>{englishCert}</option>
                  )}
                </select>
              </div>

              <div>
                <label htmlFor="koreanCert" className={labelClass}>
                  {t("koreanCertLabel")}
                </label>
                <select
                  id="koreanCert"
                  value={koreanCert}
                  onChange={(event) => setKoreanCert(event.target.value)}
                  className={inputClass}
                >
                  <option value="">{t("chooseCertDefault")}</option>
                  {koreanCerts.map((cert) => (
                    <option key={cert.value} value={cert.value}>
                      {cert.label}
                    </option>
                  ))}
                  {koreanCert && !koreanCerts.some((c) => c.value === koreanCert) && (
                    <option value={koreanCert}>{koreanCert}</option>
                  )}
                </select>
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between">
                  <span className={labelClass}>{t("otherLanguagesLabel")}</span>
                  <button
                    type="button"
                    onClick={addOtherLanguage}
                    className="inline-flex items-center gap-1 rounded-lg border border-brand/30 bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-strong transition hover:bg-sky"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t("addLanguageBtn")}
                  </button>
                </div>

                {otherLanguages.length > 0 && (
                  <div className="mt-2 space-y-2.5">
                    {otherLanguages.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col gap-2 sm:flex-row sm:items-center"
                      >
                        <input
                          type="text"
                          value={item.language}
                          onChange={(e) =>
                            updateOtherLanguage(idx, {
                              language: e.target.value,
                            })
                          }
                          placeholder={t("languageNamePlaceholder")}
                          className={inputClass}
                        />
                        <input
                          type="text"
                          value={item.certificate}
                          onChange={(e) =>
                            updateOtherLanguage(idx, {
                              certificate: e.target.value,
                            })
                          }
                          placeholder={t("languageLevelPlaceholder")}
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => removeOtherLanguage(idx)}
                          className="inline-flex shrink-0 items-center justify-center rounded-lg border border-line p-2 text-muted transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                          title={t("deleteLanguageTitle")}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 3. Điều kiện mong muốn */}
          <section className="space-y-5 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
            <h2 className="flex items-center gap-2 border-b border-line pb-3 text-base font-bold text-ink">
              <Target className="h-5 w-5 text-brand" />
              {t("preferencesSection")}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="desiredPosition" className={labelClass}>
                  {t("desiredPositionLabel")}
                </label>
                <input
                  id="desiredPosition"
                  type="text"
                  value={desiredPosition}
                  maxLength={150}
                  onChange={(event) => setDesiredPosition(event.target.value)}
                  placeholder={t("desiredPositionPlaceholder")}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="jobCategory" className={labelClass}>
                  {t("jobCategoryLabel")}
                </label>
                <select
                  id="jobCategory"
                  value={jobCategory}
                  onChange={(event) => setJobCategory(event.target.value)}
                  className={inputClass}
                >
                  <option value="">{t("chooseDefault")}</option>
                  {JOB_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="experienceMonths" className={labelClass}>
                  {t("experienceMonthsLabel")}
                </label>
                <select
                  id="experienceMonths"
                  value={experienceMonths}
                  onChange={(event) => setExperienceMonths(event.target.value)}
                  className={inputClass}
                >
                  <option value="">{t("chooseDefault")}</option>
                  {experienceMonthOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                  {experienceMonths &&
                    !experienceMonthOptions.some((o) => o.value === experienceMonths) && (
                      <option value={experienceMonths}>
                        {experienceMonths}
                      </option>
                    )}
                </select>
              </div>

              <div>
                <label htmlFor="currentSalary" className={labelClass}>
                  {t("currentSalaryLabel")}
                </label>
                <input
                  id="currentSalary"
                  type="text"
                  value={currentSalary}
                  maxLength={50}
                  onChange={(event) => setCurrentSalary(event.target.value)}
                  placeholder={t("currentSalaryPlaceholder")}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <span className={labelClass}>
                  {t("desiredWorkModeLabel")}
                </span>
                <div className="mt-1.5 inline-flex flex-wrap gap-2 rounded-xl border border-line bg-canvas p-1">
                  {workModes.map((mode) => {
                    const active = workMode === mode.value;
                    return (
                      <button
                        key={mode.value}
                        type="button"
                        onClick={() => setWorkMode(mode.value)}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                          active
                            ? "bg-brand text-white shadow-sm"
                            : "text-ink-soft hover:bg-white hover:text-ink"
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 4. Kinh nghiệm */}
          <section className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                <Briefcase className="h-5 w-5 text-brand" />
                {t("experienceSection")}
              </h2>
              <button
                type="button"
                onClick={addExperience}
                className="inline-flex items-center gap-1 rounded-lg border border-brand/30 bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand-strong transition hover:bg-sky"
              >
                <Plus className="h-3.5 w-3.5" />
                {t("addBtn")}
              </button>
            </div>

            {experiences.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line bg-canvas/50 p-6 text-center">
                <p className="text-xs text-muted">
                  {t("noExperiences")}
                </p>
                <button
                  type="button"
                  onClick={addExperience}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t("addExperienceBtn")}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {experiences.map((exp, idx) => (
                  <div
                    key={exp.id || idx}
                    className="space-y-3 rounded-xl border border-line bg-canvas/40 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-brand">
                        {t("experienceItemTitle", { number: idx + 1 })}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeExperience(idx)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-muted transition hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t("deleteBtn")}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>{t("companyLabel")}</label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) =>
                            updateExperience(idx, { company: e.target.value })
                          }
                          placeholder={t("companyPlaceholder")}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{t("positionLabel")}</label>
                        <input
                          type="text"
                          value={exp.position}
                          onChange={(e) =>
                            updateExperience(idx, { position: e.target.value })
                          }
                          placeholder={t("positionPlaceholder")}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{t("startDateLabel")}</label>
                        <input
                          type="text"
                          value={exp.startDate}
                          onChange={(e) =>
                            updateExperience(idx, { startDate: e.target.value })
                          }
                          placeholder={t("startDatePlaceholder")}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{t("endDateLabel")}</label>
                        <input
                          type="text"
                          value={exp.endDate}
                          onChange={(e) =>
                            updateExperience(idx, { endDate: e.target.value })
                          }
                          placeholder={t("endDatePlaceholder")}
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>
                          {t("jobDescLabel")}
                        </label>
                        <textarea
                          rows={3}
                          value={exp.description}
                          onChange={(e) =>
                            updateExperience(idx, {
                              description: e.target.value,
                            })
                          }
                          placeholder={t("jobDescPlaceholder")}
                          className={`${inputClass} resize-y`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 5. Dự án */}
          <section className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                <FolderKanban className="h-5 w-5 text-brand" />
                {t("projectSection")}
              </h2>
              <button
                type="button"
                onClick={addProject}
                className="inline-flex items-center gap-1 rounded-lg border border-brand/30 bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand-strong transition hover:bg-sky"
              >
                <Plus className="h-3.5 w-3.5" />
                {t("addBtn")}
              </button>
            </div>

            {projects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line bg-canvas/50 p-6 text-center">
                <p className="text-xs text-muted">
                  {t("noProjects")}
                </p>
                <button
                  type="button"
                  onClick={addProject}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t("addProjectBtn")}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {projects.map((proj, idx) => (
                  <div
                    key={proj.id || idx}
                    className="space-y-3 rounded-xl border border-line bg-canvas/40 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-brand">
                        {t("projectItemTitle", { number: idx + 1 })}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeProject(idx)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-muted transition hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t("deleteBtn")}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>{t("projectNameLabel")}</label>
                        <input
                          type="text"
                          value={proj.name}
                          onChange={(e) =>
                            updateProject(idx, { name: e.target.value })
                          }
                          placeholder={t("projectNamePlaceholder")}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{t("roleLabel")}</label>
                        <input
                          type="text"
                          value={proj.role}
                          onChange={(e) =>
                            updateProject(idx, { role: e.target.value })
                          }
                          placeholder={t("rolePlaceholder")}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>{t("techLabel")}</label>
                        <input
                          type="text"
                          value={proj.technologies}
                          onChange={(e) =>
                            updateProject(idx, { technologies: e.target.value })
                          }
                          placeholder="Java, Spring Boot, Next.js, PostgreSQL, Docker"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          {t("projectUrlLabel")}
                        </label>
                        <input
                          type="text"
                          value={proj.link ?? ""}
                          onChange={(e) =>
                            updateProject(idx, { link: e.target.value })
                          }
                          placeholder="https://github.com/..."
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>{t("projectDescLabel")}</label>
                        <textarea
                          rows={3}
                          value={proj.description}
                          onChange={(e) =>
                            updateProject(idx, { description: e.target.value })
                          }
                          placeholder={t("projectDescPlaceholder")}
                          className={`${inputClass} resize-y`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 6. File CV / Resume (PDF) */}
          <section className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                <FileText className="h-5 w-5 text-emerald-600" />
                {t("cvSectionTitleR2")}
              </h2>
              <Link
                href="/cv"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
              >
                {t("manageCvsAtMyCvs")} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Đồng bộ trực tiếp với CV đã tạo theo mẫu */}
            {cvsQuery.data && cvsQuery.data.length > 0 && (
              <div className="rounded-xl border border-brand/25 bg-sky/40 p-4">
                <p className="text-xs font-bold text-ink">
                  {t("syncWithTemplateTitle")}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-soft">
                  {t("syncWithTemplateDesc1")}
                  <Link href="/cv" className="font-semibold text-brand underline">
                    {t("myCvsLink")}
                  </Link>{" "}
                  {t("syncWithTemplateDesc2")}
                </p>
                <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <select
                    value={selectedTemplateCvId || cvsQuery.data[0].id}
                    onChange={(e) => setSelectedTemplateCvId(e.target.value)}
                    aria-label={t("syncCvSelectAria")}
                    className="min-w-0 flex-1 rounded-lg border border-line bg-white px-3 py-2 text-xs text-ink focus:border-brand focus:outline-none"
                  >
                    {cvsQuery.data.map((cv) => (
                      <option key={cv.id} value={cv.id}>
                        {cv.name}
                        {cv.targetPosition ? ` — ${cv.targetPosition}` : ""}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => void handleSyncTemplateCvToProfile()}
                    disabled={isSyncingCv}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong disabled:opacity-60"
                  >
                    {isSyncingCv ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    {isSyncingCv ? t("syncingBtn") : t("useTemplateCvBtn")}
                  </button>
                  <Link
                    href={`/cv/${selectedTemplateCvId || cvsQuery.data[0].id}/edit`}
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg border border-brand/30 bg-white px-3 py-2 text-xs font-semibold text-brand transition hover:bg-sky"
                  >
                    {t("editTemplateLink")}
                  </Link>
                </div>
              </div>
            )}

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf,application/pdf"
              className="hidden"
            />

            <div className="rounded-lg border-2 border-dashed border-line p-5 text-center transition-colors hover:border-brand">
              {isUploading ? (
                <div className="flex flex-col items-center justify-center gap-2 py-4">
                  <Loader2 className="h-8 w-8 animate-spin text-brand" />
                  <p className="text-sm font-medium text-ink-soft">
                    {t("uploadingCv")}
                  </p>
                </div>
              ) : resumeUrl ? (
                <div className="flex flex-col items-stretch justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-emerald-900">
                        {t("cvReady")}
                      </p>
                      <p className="text-xs text-emerald-700">
                        {t("cvSavedDesc")}
                        <Link
                          href="/cv"
                          className="font-semibold underline underline-offset-2"
                        >
                          {t("myCvsLink")}
                        </Link>
                        .
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap shrink-0 items-center gap-2">
                    <a
                      href={resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
                    >
                      {t("viewCv")} <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-sky"
                    >
                      {t("uploadAnotherCv")}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleClearResumeFromProfile()}
                      disabled={isClearingResume}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                    >
                      {isClearingResume ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      {t("deleteCvBtn")}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-4">
                  <Upload className="mx-auto mb-2 h-10 w-10 text-muted" />
                  <p className="text-sm font-medium text-ink-soft">
                    {t("uploadCvTitleR2")}
                  </p>
                  <p className="mb-4 mt-1 text-xs text-muted">
                    {t("uploadCvHint")}
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg bg-sky px-4 py-2 text-sm font-medium text-brand transition hover:bg-sky"
                  >
                    {t("chooseFile")}
                  </button>
                </div>
              )}
            </div>
            {errors.resumeUrl && (
              <p className="text-xs font-medium text-rose-600">
                {errors.resumeUrl}
              </p>
            )}
          </section>

          <div className="flex flex-col-reverse items-stretch justify-end gap-3 sm:flex-row sm:items-center">
            <Link
              href="/candidate/applications"
              className="rounded-lg border border-line px-5 py-2.5 text-center text-sm font-semibold text-ink-soft transition hover:bg-sky"
            >
              {t("appliedJobs")}
            </Link>
            {isDirty && (
              <button
                type="button"
                onClick={resetToSavedProfile}
                disabled={updateProfileMutation.isPending}
                className="rounded-lg border border-line bg-white px-5 py-2.5 text-center text-sm font-semibold text-ink-soft transition hover:bg-canvas disabled:opacity-60"
              >
                {t("undoChangesBtn")}
              </button>
            )}
            <button
              type="submit"
              disabled={updateProfileMutation.isPending || isUploading}
              className="flex items-center justify-center gap-2 rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:opacity-70"
            >
              {updateProfileMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              {t("saveChanges")}
            </button>
          </div>
        </form>

        {/* Sidebar */}
        <aside className="space-y-5">
          {/* Tiến độ hoàn thiện */}
          <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-brand text-sm font-bold text-white">
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={fullName || user?.fullName || t("avatarAlt")}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials(fullName || user?.fullName)
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={isAvatarUploading}
                  className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-brand text-white shadow-sm transition hover:bg-brand-strong disabled:opacity-70"
                  aria-label={t("changeAvatarAria")}
                  title={t("changeAvatarAria")}
                >
                  {isAvatarUploading ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Camera className="h-3 w-3" />
                  )}
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarFile}
                  className="hidden"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">
                  {fullName || user?.fullName || t("defaultCandidateName")}
                </p>
                <p className="flex items-center gap-1 truncate text-xs text-muted">
                  <Mail className="h-3 w-3" />
                  {user?.email}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={isAvatarUploading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand disabled:opacity-60"
              >
                <Upload className="h-3 w-3" />
                {avatarUrl ? t("changeAvatar") : t("uploadAvatar")}
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  disabled={isAvatarUploading}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-muted transition hover:text-rose-600 disabled:opacity-60"
                >
                  <X className="h-3 w-3" /> {t("removeAvatar")}
                </button>
              )}
            </div>
            <p className="mt-1.5 text-[10px] text-muted">
              {t("avatarHint")}
            </p>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink-soft">
                  {t("completionLabel")}
                </span>
                <span className="font-bold text-brand">
                  {completion.percent}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-sky">
                <div
                  className="h-full rounded-full bg-brand transition-all"
                  style={{ width: `${completion.percent}%` }}
                />
              </div>
            </div>

            <ul className="mt-4 space-y-2">
              {completion.checks.map((check) => (
                <li
                  key={check.label}
                  className="flex items-center gap-2 text-xs"
                >
                  {check.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <span className="h-4 w-4 shrink-0 rounded-full border-2 border-line" />
                  )}
                  <span
                    className={
                      check.done ? "text-muted line-through" : "text-ink-soft"
                    }
                  >
                    {check.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <ChangePasswordCard />

          {/* Mẹo */}
          <div className="rounded-2xl border border-line bg-canvas p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <Lightbulb className="h-4 w-4" />
              {t("tipsTitleViu")}
            </h3>
            <ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-relaxed text-ink-soft">
              <li>{t("tipViu1")}</li>
              <li>{t("tipViu2")}</li>
              <li>{t("tipViu3")}</li>
            </ul>
            <Link
              href="/cv"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              {t("openCvBuilderLink")} <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function CandidateProfilePage() {
  const t = useTranslations("candidateProfile");
  const { user } = useAuth();

  const profileQuery = useQuery<SeekerProfile>({
    queryKey: ["candidate-profile", user?.id],
    queryFn: async () => {
      const res = await api.get<SeekerProfile>("/candidate/profile");
      return res.data;
    },
    enabled: !!user,
    retry: 1,
  });

  return (
    <RoleGuard allow={["ROLE_CANDIDATE"]}>
      {profileQuery.isLoading ? (
        <LoadingState message={t("loadingProfile")} />
      ) : profileQuery.isError || !profileQuery.data ? (
        <div className="mx-auto max-w-xl px-4 py-12">
          <ErrorState
            message={getApiErrorMessage(
              profileQuery.error,
              t("loadErrorMsg"),
            )}
            onRetry={() => profileQuery.refetch()}
          />
        </div>
      ) : (
        <CandidateProfileForm
          key={profileQuery.data.updatedAt ?? profileQuery.data.id}
          initialProfile={profileQuery.data}
        />
      )}
    </RoleGuard>
  );
}
