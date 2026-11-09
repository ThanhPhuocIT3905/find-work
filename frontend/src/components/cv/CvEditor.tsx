"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { Modal } from "@/components/ui/modal";
import {
  CvPreview,
  type CvPreviewSection,
} from "@/components/cv/CvPreview";
import { CvTemplatePreview } from "@/components/cv/CvTemplatePreview";
import { CvAiPanel } from "@/components/cv/CvAiPanel";
import { SelectInput, TextArea, TextInput } from "@/components/cv/form-controls";
import {
  CV_ACCENT_COLORS,
  CV_CATEGORIES,
  CV_FONTS,
  cvCompletion,
  downloadCvPdf,
  formatCvDate,
  formatCvDateTime,
  mergeSkills,
  splitSkillInput,
  toCvRequest,
} from "@/lib/cv";
import {
  CV_TEMPLATES,
  getCvTemplate,
  styleLabel,
  type CvSectionKey,
} from "@/lib/cv-templates";
import { cn } from "@/lib/utils";
import type {
  Cv,
  CvDraft,
  CvPersonalInfo,
  CvSummary,
} from "@/types/cv";
import { toast } from "sonner";
import {
  AlignLeft,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Briefcase,
  CheckCircle2,
  Download,
  Eye,
  FolderGit2,
  GraduationCap,
  LayoutGrid,
  LayoutTemplate,
  Library,
  Loader2,
  Minus,
  Palette,
  Pencil,
  Plus,
  Redo2,
  Save,
  Sparkles,
  Trash2,
  Undo2,
  User,
  X,
} from "lucide-react";

type PanelId = "design" | "add" | "layout" | "templates" | "ai" | "library";

const SECTION_META: Record<
  CvPreviewSection,
  { label: string; icon: typeof User; note: string }
> = {
  personal: {
    label: "Thông tin cá nhân",
    icon: User,
    note: "Họ tên, vị trí, liên hệ và ảnh đại diện.",
  },
  summary: {
    label: "Giới thiệu bản thân",
    icon: AlignLeft,
    note: "Mục tiêu nghề nghiệp ngắn gọn, nổi bật thế mạnh.",
  },
  experience: {
    label: "Kinh nghiệm làm việc",
    icon: Briefcase,
    note: "Công ty, chức danh, thời gian và thành tích.",
  },
  education: {
    label: "Học vấn",
    icon: GraduationCap,
    note: "Trường, bằng cấp và chuyên ngành.",
  },
  projects: {
    label: "Dự án",
    icon: FolderGit2,
    note: "Dự án tiêu biểu chứng minh năng lực.",
  },
  skills: {
    label: "Kỹ năng",
    icon: Sparkles,
    note: "Kỹ năng chuyên môn và kỹ năng mềm.",
  },
};

const LIST_SECTIONS: CvSectionKey[] = [
  "experience",
  "education",
  "projects",
  "skills",
];

const LAYOUT_OPTIONS = [
  {
    id: "single",
    label: "Một cột",
    note: "Nội dung chạy dọc, phù hợp hầu hết vị trí và chuẩn ATS.",
  },
  {
    id: "timeline",
    label: "Timeline",
    note: "Kinh nghiệm dạng dòng thời gian có điểm mốc.",
  },
  {
    id: "sidebar",
    label: "Hai cột",
    note: "Thông tin phụ ở cột trái, nội dung chính bên phải.",
  },
] as const;

const TOOLS: { id: PanelId; label: string; icon: typeof Palette }[] = [
  { id: "design", label: "Thiết kế & Font", icon: Palette },
  { id: "add", label: "Thêm mục", icon: Plus },
  { id: "layout", label: "Bố cục", icon: LayoutGrid },
  { id: "templates", label: "Đổi mẫu CV", icon: LayoutTemplate },
  { id: "ai", label: "Gợi ý viết CV", icon: Sparkles },
  { id: "library", label: "Thư viện CV", icon: Library },
];

interface CvEditorProps {
  initialDraft: CvDraft;
  cvId?: string;
}

interface EditorHistory {
  past: CvDraft[];
  present: CvDraft;
  future: CvDraft[];
}

export function CvEditor({ initialDraft, cvId }: CvEditorProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [id, setId] = useState<string | undefined>(cvId);
  const [history, setHistory] = useState<EditorHistory>({
    past: [],
    present: initialDraft,
    future: [],
  });
  const draft = history.present;
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    JSON.stringify(initialDraft),
  );
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [panel, setPanel] = useState<PanelId | null>(null);
  const [section, setSection] = useState<CvPreviewSection | null>(null);
  const [zoom, setZoom] = useState(0.8);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [overflow, setOverflow] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [skillCategory, setSkillCategory] = useState<"technical" | "soft">(
    "technical",
  );
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const dirty = JSON.stringify(draft) !== savedSnapshot;
  const meta = getCvTemplate(draft.templateCode);
  const completion = cvCompletion(draft);

  const commit = useCallback(
    (updater: CvDraft | ((current: CvDraft) => CvDraft)) => {
      setHistory((state) => {
        const next =
          typeof updater === "function" ? updater(state.present) : updater;
        if (next === state.present) return state;
        return {
          past: [...state.past, state.present].slice(-80),
          present: next,
          future: [],
        };
      });
    },
    [],
  );

  const undo = useCallback(() => {
    setHistory((state) => {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future].slice(0, 80),
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((state) => {
      if (state.future.length === 0) return state;
      const [next, ...rest] = state.future;
      return {
        past: [...state.past, state.present].slice(-80),
        present: next,
        future: rest,
      };
    });
  }, []);

  const saveMutation = useMutation({
    mutationFn: async (payloadDraft: CvDraft) => {
      const payload = toCvRequest(payloadDraft);
      if (id) {
        const res = await api.put<Cv>(`/cv/${id}`, payload);
        return res.data;
      }
      const res = await api.post<Cv>("/cv", payload);
      return res.data;
    },
    onSuccess: (data, payloadDraft) => {
      setSavedSnapshot(JSON.stringify(payloadDraft));
      setSavedAt(new Date().toISOString());
      if (!id) {
        setId(data.id);
        router.replace(`/cv/${data.id}/edit`);
      }
      queryClient.invalidateQueries({ queryKey: ["cvs"] });
      queryClient.invalidateQueries({ queryKey: ["cv", data.id] });
      queryClient.invalidateQueries({ queryKey: ["cv-versions", data.id] });
      toast.success("Đã lưu CV thành công.");
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(
          error,
          "Không thể lưu CV. Vui lòng kiểm tra lại thông tin.",
        ),
      );
    },
  });

  const validate = (): boolean => {
    if (!draft.name.trim()) {
      toast.error("Vui lòng đặt tên cho CV.");
      return false;
    }
    if (!draft.personalInfo.fullName.trim()) {
      toast.error("Vui lòng nhập họ và tên.");
      setSection("personal");
      return false;
    }
    const email = draft.personalInfo.email.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Email liên hệ không hợp lệ.");
      setSection("personal");
      return false;
    }
    return true;
  };

  const handleSave = () => {
    if (!validate()) return;
    saveMutation.mutate(draft);
  };

  const handleExport = async () => {
    if (!validate()) return;
    setExporting(true);
    try {
      let targetId = id;
      if (!targetId) {
        const created = await saveMutation.mutateAsync(draft);
        targetId = created.id;
      }
      await downloadCvPdf(targetId, draft.name);
      toast.success("Đã xuất CV ra PDF.");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Không thể xuất PDF. Vui lòng thử lại."),
      );
    } finally {
      setExporting(false);
    }
  };

  const shortcuts = useRef({ undo, redo, save: handleSave });

  // Giữ phím tắt luôn gọi đúng phiên bản mới nhất của các hành động.
  useEffect(() => {
    shortcuts.current = { undo, redo, save: handleSave };
  });

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;
      const key = event.key.toLowerCase();
      if (key === "s") {
        event.preventDefault();
        shortcuts.current.save();
      } else if (key === "z" && event.shiftKey) {
        event.preventDefault();
        shortcuts.current.redo();
      } else if (key === "z") {
        event.preventDefault();
        shortcuts.current.undo();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const patchInfo = (patch: Partial<CvPersonalInfo>) =>
    commit((current) => ({
      ...current,
      personalInfo: { ...current.personalInfo, ...patch },
    }));

  const handleAvatarFile = async (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Chỉ hỗ trợ file ảnh JPG, PNG hoặc WEBP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ảnh vượt quá 5MB. Vui lòng chọn ảnh nhỏ hơn.");
      return;
    }
    setAvatarUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await api.post<{ fileUrl: string }>(
        "/storage/upload?folder=avatars",
        form,
      );
      patchInfo({ avatarUrl: res.data.fileUrl });
      toast.success("Đã cập nhật ảnh đại diện.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Không tải được ảnh. Vui lòng thử lại."));
    } finally {
      setAvatarUploading(false);
    }
  };

  const addExperience = () => {
    commit((current) => ({
      ...current,
      experiences: [
        ...current.experiences,
        {
          company: "",
          position: current.targetPosition,
          startDate: "",
          endDate: "",
          current: false,
          description: "",
        },
      ],
    }));
    setPanel(null);
    setSection("experience");
  };

  const patchExperience = (
    index: number,
    patch: Partial<CvDraft["experiences"][number]>,
  ) =>
    commit((current) => ({
      ...current,
      experiences: current.experiences.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }));

  const removeExperience = (index: number) =>
    commit((current) => ({
      ...current,
      experiences: current.experiences.filter((_, i) => i !== index),
    }));

  const addEducation = () => {
    commit((current) => ({
      ...current,
      educations: [
        ...current.educations,
        {
          school: "",
          degree: "",
          major: "",
          startDate: "",
          endDate: "",
          description: "",
        },
      ],
    }));
    setPanel(null);
    setSection("education");
  };

  const patchEducation = (
    index: number,
    patch: Partial<CvDraft["educations"][number]>,
  ) =>
    commit((current) => ({
      ...current,
      educations: current.educations.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }));

  const removeEducation = (index: number) =>
    commit((current) => ({
      ...current,
      educations: current.educations.filter((_, i) => i !== index),
    }));

  const addProject = () => {
    commit((current) => ({
      ...current,
      projects: [
        ...current.projects,
        {
          name: "",
          role: "",
          startDate: "",
          endDate: "",
          description: "",
          technologies: "",
          link: "",
        },
      ],
    }));
    setPanel(null);
    setSection("projects");
  };

  const patchProject = (
    index: number,
    patch: Partial<CvDraft["projects"][number]>,
  ) =>
    commit((current) => ({
      ...current,
      projects: current.projects.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }));

  const removeProject = (index: number) =>
    commit((current) => ({
      ...current,
      projects: current.projects.filter((_, i) => i !== index),
    }));

  const addSkill = (names: string[] = [""], category = skillCategory) =>
    commit((current) => ({
      ...current,
      skills:
        names.length === 1 && !names[0]
          ? [
              ...current.skills,
              { name: "", level: "", category },
            ]
          : mergeSkills(current.skills, names, category),
    }));

  const patchSkill = (
    index: number,
    patch: Partial<CvDraft["skills"][number]>,
  ) =>
    commit((current) => ({
      ...current,
      skills: current.skills.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }));

  const removeSkill = (index: number) =>
    commit((current) => ({
      ...current,
      skills: current.skills.filter((_, i) => i !== index),
    }));

  const applyTemplate = (code: string) => {
    const template = getCvTemplate(code);
    commit((current) => ({
      ...current,
      templateCode: template.code,
      accentColor: template.accentColor,
      fontFamily: template.serif ? "Georgia" : current.fontFamily,
    }));
  };

  const applySummary = (text: string) => {
    patchInfo({ summary: text });
    setPanel(null);
    setSection("summary");
  };

  const applyExperience = (text: string) => {
    commit((current) => {
      if (current.experiences.length === 0) {
        return {
          ...current,
          experiences: [
            {
              company: "",
              position: current.targetPosition,
              startDate: "",
              endDate: "",
              current: false,
              description: text,
            },
          ],
        };
      }
      return {
        ...current,
        experiences: current.experiences.map((item, index) =>
          index === 0 ? { ...item, description: text } : item,
        ),
      };
    });
    setPanel(null);
    setSection("experience");
  };

  const applyProject = (text: string) => {
    commit((current) => {
      if (current.projects.length === 0) {
        return {
          ...current,
          projects: [
            {
              name: "",
              role: "",
              startDate: "",
              endDate: "",
              description: text,
              technologies: "",
              link: "",
            },
          ],
        };
      }
      return {
        ...current,
        projects: current.projects.map((item, index) =>
          index === 0 ? { ...item, description: text } : item,
        ),
      };
    });
    setPanel(null);
    setSection("projects");
  };

  const applySkills = (names: string[]) =>
    commit((current) => ({
      ...current,
      skills: mergeSkills(current.skills, names),
    }));

  const cvsQuery = useQuery<CvSummary[]>({
    queryKey: ["cvs"],
    queryFn: async () => {
      const res = await api.get<CvSummary[]>("/cv");
      return res.data;
    },
    retry: false,
  });

  const clearSection = (key: CvSectionKey) => {
    if (key === "summary") patchInfo({ summary: "" });
    if (key === "experience") commit((current) => ({ ...current, experiences: [] }));
    if (key === "education") commit((current) => ({ ...current, educations: [] }));
    if (key === "projects") commit((current) => ({ ...current, projects: [] }));
    if (key === "skills") commit((current) => ({ ...current, skills: [] }));
    setSection(null);
    toast(`Đã xóa nội dung mục ${SECTION_META[key].label}.`, {
      action: { label: "Hoàn tác", onClick: undo },
    });
  };

  const addForSection = (key: CvSectionKey) => {
    switch (key) {
      case "experience":
        addExperience();
        break;
      case "education":
        addEducation();
        break;
      case "projects":
        addProject();
        break;
      case "skills":
        addSkill();
        break;
      default:
        setSection("summary");
        setPanel(null);
    }
  };

  const renderActions = (key: CvPreviewSection) => (
    <div
      onClick={(event) => event.stopPropagation()}
      className="absolute right-1 top-1 z-10 flex items-center gap-0.5 rounded-md bg-white/95 p-0.5 shadow-md ring-1 ring-line transition-opacity duration-150 focus-within:opacity-100 lg:opacity-0 lg:group-hover/sec:opacity-100"
    >
      <button
        type="button"
        onClick={() => {
          setSection(key);
          setPanel(null);
        }}
        title="Chỉnh sửa mục"
        aria-label={`Chỉnh sửa ${SECTION_META[key].label}`}
        className="rounded p-1 text-ink-soft transition hover:bg-sky hover:text-brand"
      >
        <Pencil className="h-3 w-3" />
      </button>
      {key !== "personal" && (
        <button
          type="button"
          onClick={() => addForSection(key)}
          title={key === "summary" ? "Viết giới thiệu" : "Thêm mục"}
          aria-label={`Thêm ${SECTION_META[key].label}`}
          className="rounded p-1 text-ink-soft transition hover:bg-sky hover:text-brand"
        >
          <Plus className="h-3 w-3" />
        </button>
      )}
      {key !== "personal" && (
        <button
          type="button"
          onClick={() => clearSection(key)}
          title="Xóa mục"
          aria-label={`Xóa ${SECTION_META[key].label}`}
          className="rounded p-1 text-ink-soft transition hover:bg-rose-50 hover:text-rose-600"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      )}
    </div>
  );

  const panelTitle: Record<PanelId, string> = {
    design: "Thiết kế & Font",
    add: "Thêm mục",
    layout: "Bố cục",
    templates: "Đổi mẫu CV",
    ai: "Gợi ý viết CV",
    library: "Thư viện CV",
  };

  return (
    <div className="min-h-screen bg-canvas pb-16">
      <div className="sticky top-[58px] z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="flex flex-wrap items-center gap-2 px-3 py-2 lg:px-4">
          <Link
            href="/cv"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-soft transition hover:bg-sky hover:text-brand"
            aria-label="Về quản lý CV"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="min-w-0 flex-1">
            <input
              value={draft.name}
              onChange={(event) => commit((current) => ({ ...current, name: event.target.value }))}
              placeholder="CV chưa đặt tên"
              maxLength={150}
              aria-label="Tên CV"
              className="w-full max-w-md truncate rounded-lg border border-transparent px-2 py-1 text-[15px] font-bold text-ink outline-none transition hover:border-line focus:border-brand focus:bg-white"
            />
            <p className="px-2 text-[11px] text-muted">
              {dirty ? (
                "Có thay đổi chưa lưu"
              ) : savedAt ? (
                <span className="inline-flex items-center gap-1 text-emerald-600">
                  <CheckCircle2 className="h-3 w-3" /> Đã lưu lúc{" "}
                  {formatCvDateTime(savedAt)}
                </span>
              ) : (
"Bấm Lưu CV hoặc Ctrl+S để lưu thay đổi"
              )}
            </p>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={undo}
              disabled={history.past.length === 0}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition hover:bg-sky hover:text-brand disabled:opacity-40"
              aria-label="Hoàn tác"
              title="Hoàn tác (Ctrl+Z)"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={history.future.length === 0}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition hover:bg-sky hover:text-brand disabled:opacity-40"
              aria-label="Làm lại"
              title="Làm lại (Ctrl+Shift+Z)"
            >
              <Redo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="hidden items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand sm:inline-flex"
            >
              <Eye className="h-4 w-4" /> Xem trước
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saveMutation.isPending}
              className="cl-btn cl-btn-primary px-3 py-2 text-xs disabled:opacity-60"
            >
              {saveMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Lưu CV
            </button>
          </div>
        </div>

        <div className="flex gap-1 overflow-x-auto border-t border-line px-2 py-1.5 lg:hidden">
          {TOOLS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => {
                setPanel((current) => (current === tool.id ? null : tool.id));
                setSection(null);
              }}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition",
                panel === tool.id
                  ? "bg-sky text-brand-strong"
                  : "text-ink-soft hover:bg-canvas",
              )}
            >
              <tool.icon className="h-3.5 w-3.5" />
              {tool.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-start">
        <aside className="sticky top-[118px] hidden max-h-[calc(100vh-118px)] w-[224px] shrink-0 self-start overflow-y-auto border-r border-line bg-white p-3 lg:block">
          <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-wider text-muted">
            Công cụ soạn CV
          </p>
          <div className="space-y-1">
            {TOOLS.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  setPanel((current) => (current === tool.id ? null : tool.id));
                  setSection(null);
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] font-semibold transition",
                  panel === tool.id
                    ? "bg-sky text-brand-strong"
                    : "text-ink-soft hover:bg-canvas",
                )}
              >
                <tool.icon className="h-4 w-4 shrink-0" />
                {tool.label}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-line bg-canvas p-3">
            <p className="text-[11px] font-bold text-ink">
              Hoàn thiện {completion.percent}%
            </p>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-brand transition-all"
                style={{ width: `${completion.percent}%` }}
              />
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              {completion.checks.filter((item) => !item.done).length} mục cần bổ
              sung để CV nổi bật hơn.
            </p>
          </div>
        </aside>

        {panel && (
          <aside className="fixed inset-x-0 bottom-0 z-40 max-h-[72vh] overflow-y-auto rounded-t-2xl border-t border-line bg-white p-4 shadow-2xl lg:sticky lg:top-[118px] lg:z-auto lg:max-h-[calc(100vh-118px)] lg:w-[320px] lg:shrink-0 lg:self-start lg:rounded-none lg:border-r lg:border-t-0 lg:shadow-none">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-ink">{panelTitle[panel]}</p>
              <button
                type="button"
                onClick={() => setPanel(null)}
                className="rounded-lg p-1 text-muted transition hover:bg-sky hover:text-ink-soft"
                aria-label="Đóng bảng công cụ"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {panel === "design" && (
              <div className="space-y-4">
                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">
                    Màu nhấn
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {CV_ACCENT_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() =>
                          commit((current) => ({ ...current, accentColor: color }))
                        }
                        aria-label={`Màu ${color}`}
                        className={cn(
                          "h-7 w-7 rounded-full ring-2 ring-offset-2 transition",
                          draft.accentColor.toLowerCase() === color.toLowerCase()
                            ? "ring-brand"
                            : "ring-transparent hover:ring-line",
                        )}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">
                    Font chữ
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {CV_FONTS.map((font) => (
                      <button
                        key={font}
                        type="button"
                        onClick={() =>
                          commit((current) => ({ ...current, fontFamily: font }))
                        }
                        style={{ fontFamily: font }}
                        className={cn(
                          "rounded-lg border px-2.5 py-1.5 text-left text-[12px] transition",
                          draft.fontFamily === font
                            ? "border-brand bg-sky text-brand-strong"
                            : "border-line text-ink-soft hover:border-brand/40",
                        )}
                      >
                        {font}
                      </button>
                    ))}
                  </div>
                  {meta.serif && (
                    <p className="mt-2 rounded-lg bg-canvas px-2.5 py-2 text-[10px] leading-relaxed text-muted">
                      Mẫu {meta.name} dùng font serif chuẩn Harvard, lựa chọn font
                      phía trên chỉ áp dụng cho mẫu không dùng serif.
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-line p-3">
                  <p className="text-[11px] font-bold text-ink">Mẫu đang dùng</p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {meta.name} · {styleLabel(meta.style)}
                  </p>
                  <Link
                    href="/cv/templates"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline"
                  >
                    Xem 45 mẫu CV <LayoutTemplate className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            )}

            {panel === "add" && (
              <div className="space-y-2">
                <p className="rounded-lg bg-canvas px-3 py-2 text-[11px] leading-relaxed text-muted">
                  CV của bạn đang hoàn thiện {completion.percent}%. Thêm các mục
                  còn thiếu bên dưới.
                </p>
                {(["personal", "summary", ...LIST_SECTIONS] as CvPreviewSection[]).map(
                  (key) => {
                    const item = SECTION_META[key];
                    const count =
                      key === "experience"
                        ? draft.experiences.length
                        : key === "education"
                          ? draft.educations.length
                          : key === "projects"
                            ? draft.projects.length
                            : key === "skills"
                              ? draft.skills.length
                              : 0;
                    const done =
                      key === "summary"
                        ? Boolean(draft.personalInfo.summary.trim())
                        : key === "personal"
                          ? Boolean(draft.personalInfo.fullName.trim())
                          : count > 0;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setSection(key);
                          setPanel(null);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl border border-line px-3 py-2 text-left transition hover:border-brand/40 hover:bg-sky/50"
                      >
                        <item.icon className="h-4 w-4 shrink-0 text-brand" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[12px] font-semibold text-ink">
                            {item.label}
                          </span>
                          <span className="block text-[10px] text-muted">
                            {count > 0 ? `${count} mục` : item.note}
                          </span>
                        </span>
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                        ) : (
                          <Plus className="h-4 w-4 shrink-0 text-muted" />
                        )}
                      </button>
                    );
                  },
                )}
              </div>
            )}

            {panel === "layout" && (
              <div className="space-y-3">
                {LAYOUT_OPTIONS.map((layout) => (
                  <div
                    key={layout.id}
                    className={cn(
                      "rounded-xl border p-3",
                      meta.layout === layout.id
                        ? "border-brand bg-sky/40"
                        : "border-line",
                    )}
                  >
                    <p className="text-[12px] font-bold text-ink">{layout.label}</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                      {layout.note}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {CV_TEMPLATES.filter(
                        (item) => item.layout === layout.id,
                      ).map((item) => (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() => applyTemplate(item.code)}
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-semibold transition",
                            draft.templateCode === item.code
                              ? "bg-brand text-white"
                              : "bg-white text-ink-soft ring-1 ring-line hover:text-brand",
                          )}
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {panel === "templates" && (
              <div className="grid grid-cols-2 gap-2">
                {CV_TEMPLATES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => applyTemplate(item.code)}
                    className={cn(
                      "overflow-hidden rounded-lg border text-left transition",
                      draft.templateCode === item.code
                        ? "border-brand ring-2 ring-brand/20"
                        : "border-line hover:border-brand/40",
                    )}
                  >
                    <div className="pointer-events-none border-b border-line bg-canvas p-1">
                      <CvTemplatePreview template={item} />
                    </div>
                    <span className="block truncate px-2 py-1.5 text-[10px] font-semibold text-ink">
                      {item.name}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {panel === "ai" && (
              <CvAiPanel
                draft={draft}
                cvId={id}
                onApplySummary={applySummary}
                onApplyExperience={applyExperience}
                onApplyProject={applyProject}
                onApplySkills={applySkills}
              />
            )}

            {panel === "library" && (
              <div className="space-y-2">
                <Link
                  href="/cv"
                  className="flex items-center justify-between rounded-xl border border-line px-3 py-2 text-[12px] font-semibold text-ink transition hover:border-brand/40 hover:text-brand"
                >
                  Quản lý tất cả CV <Library className="h-4 w-4" />
                </Link>
                {cvsQuery.isLoading ? (
                  <p className="px-2 py-2 text-[11px] text-muted">Đang tải...</p>
                ) : (
                  (cvsQuery.data ?? []).map((cv) => (
                    <Link
                      key={cv.id}
                      href={`/cv/${cv.id}/edit`}
                      className={cn(
                        "block rounded-xl border px-3 py-2 transition",
                        cv.id === id
                          ? "border-brand bg-sky/50"
                          : "border-line hover:border-brand/40",
                      )}
                    >
                      <span className="block truncate text-[12px] font-semibold text-ink">
                        {cv.name}
                      </span>
                      <span className="block text-[10px] text-muted">
                        Cập nhật {formatCvDate(cv.updatedAt)}
                      </span>
                    </Link>
                  ))
                )}
                <Link
                  href="/cv/templates"
                  className="flex items-center justify-between rounded-xl border border-dashed border-line px-3 py-2 text-[12px] font-semibold text-brand transition hover:border-brand/40"
                >
                  Tạo CV từ mẫu khác <LayoutTemplate className="h-4 w-4" />
                </Link>
              </div>
            )}
          </aside>
        )}

        <main className="min-w-0 flex-1 overflow-x-auto bg-[#eef2f7] px-3 py-5 lg:px-6">
          <div className="mx-auto w-full max-w-[900px]">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-semibold text-ink-soft">
                {meta.name} · Trang 1
              </p>
              {overflow && (
                <p className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">
                  Nội dung có thể vượt quá 1 trang A4
                </p>
              )}
            </div>
            <div
              className="mx-auto"
              style={{ width: 794, zoom }}
            >
              <div className="overflow-hidden rounded-xl bg-white shadow-[0_12px_44px_rgba(15,23,42,0.14)] ring-1 ring-black/5">
                <CvPreview
                  draft={draft}
                  frame={false}
                  fit="none"
                  onOverflowChange={setOverflow}
                  editorSelected={section}
                  editorActions={renderActions}
                  onSectionClick={(key) => {
                    setSection(key);
                    setPanel(null);
                  }}
                />
              </div>
            </div>
          </div>

          <div
            className={cn(
              "fixed bottom-20 z-30 flex justify-end lg:bottom-4",
              section ? "right-4 lg:right-[376px]" : "right-4",
            )}
          >
            <div className="flex items-center gap-1 rounded-full border border-line bg-white px-2 py-1 shadow-lg">
              <button
                type="button"
                onClick={() => setZoom((value) => Math.max(0.4, Number((value - 0.1).toFixed(2))))}
                className="flex h-7 w-7 items-center justify-center rounded-full text-ink-soft transition hover:bg-sky hover:text-brand"
                aria-label="Thu nhỏ"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[42px] text-center text-[11px] font-bold text-ink-soft">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((value) => Math.min(1.4, Number((value + 0.1).toFixed(2))))}
                className="flex h-7 w-7 items-center justify-center rounded-full text-ink-soft transition hover:bg-sky hover:text-brand"
                aria-label="Phóng to"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </main>

        {section && (
          <aside className="fixed inset-0 z-50 overflow-y-auto bg-white p-4 lg:sticky lg:top-[118px] lg:z-auto lg:max-h-[calc(100vh-118px)] lg:w-[360px] lg:shrink-0 lg:self-start lg:border-l lg:border-line">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                  Chỉnh sửa mục
                </p>
                <p className="text-sm font-bold text-ink">
                  {SECTION_META[section].label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSection(null)}
                className="rounded-lg p-1.5 text-muted transition hover:bg-sky hover:text-ink-soft"
                aria-label="Đóng chỉnh sửa"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {section === "personal" && (
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 rounded-xl border border-line p-2.5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-canvas ring-1 ring-line">
                    {draft.personalInfo.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={draft.personalInfo.avatarUrl}
                        alt="Ảnh đại diện"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-5 w-5 text-muted" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-ink">Ảnh đại diện</p>
                    <p className="text-[10px] text-muted">JPG, PNG hoặc WEBP, tối đa 5MB.</p>
                  </div>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      void handleAvatarFile(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                  {draft.personalInfo.avatarUrl && (
                    <button
                      type="button"
                      onClick={() => patchInfo({ avatarUrl: "" })}
                      className="rounded-lg p-1.5 text-muted transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Xóa ảnh đại diện"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={avatarUploading}
                    className="shrink-0 rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand disabled:opacity-60"
                  >
                    {avatarUploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      "Tải ảnh"
                    )}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <TextInput
                    id="cv-full-name"
                    label="Họ và tên"
                    required
                    value={draft.personalInfo.fullName}
                    onChange={(value) => patchInfo({ fullName: value })}
                    placeholder="Nguyễn Văn A"
                    maxLength={150}
                  />
                  <TextInput
                    id="cv-position"
                    label="Vị trí ứng tuyển"
                    value={draft.personalInfo.desiredPosition}
                    onChange={(value) => patchInfo({ desiredPosition: value })}
                    placeholder="Frontend Developer"
                    maxLength={150}
                  />
                </div>
                <TextInput
                  id="cv-email"
                  label="Email"
                  type="email"
                  value={draft.personalInfo.email}
                  onChange={(value) => patchInfo({ email: value })}
                  placeholder="ban@example.com"
                  maxLength={150}
                />
                <div className="grid grid-cols-2 gap-2">
                  <TextInput
                    id="cv-phone"
                    label="Số điện thoại"
                    type="tel"
                    value={draft.personalInfo.phone}
                    onChange={(value) => patchInfo({ phone: value })}
                    placeholder="0912 345 678"
                    maxLength={30}
                  />
                  <TextInput
                    id="cv-address"
                    label="Địa chỉ"
                    value={draft.personalInfo.address}
                    onChange={(value) => patchInfo({ address: value })}
                    placeholder="Hà Nội"
                    maxLength={200}
                  />
                </div>
                <TextInput
                  id="cv-linkedin"
                  label="LinkedIn"
                  value={draft.personalInfo.linkedin}
                  onChange={(value) => patchInfo({ linkedin: value })}
                  placeholder="linkedin.com/in/ban"
                  maxLength={255}
                />
                <TextInput
                  id="cv-website"
                  label="Website / Portfolio"
                  value={draft.personalInfo.website}
                  onChange={(value) => patchInfo({ website: value })}
                  placeholder="portfolio-cua-ban.com"
                  maxLength={255}
                />
                <TextInput
                  id="cv-avatar"
                  label="Ảnh đại diện (URL)"
                  value={draft.personalInfo.avatarUrl}
                  onChange={(value) => patchInfo({ avatarUrl: value })}
                  placeholder="https://.../avatar.jpg"
                  maxLength={500}
                  hint="Dán liên kết ảnh công khai, mẫu có sidebar sẽ hiển thị ảnh."
                />
                <SelectInput
                  id="cv-target-category"
                  label="Ngành nghề"
                  value={draft.targetCategory}
                  onChange={(value) =>
                    commit((current) => ({ ...current, targetCategory: value }))
                  }
                  options={CV_CATEGORIES.map((item) => ({
                    value: item,
                    label: item,
                  }))}
                  placeholder="Chọn ngành nghề"
                />
                <div className="grid grid-cols-2 gap-2">
                  <SelectInput
                    id="cv-language"
                    label="Ngôn ngữ"
                    value={draft.language}
                    onChange={(value) =>
                      commit((current) => ({ ...current, language: value }))
                    }
                    options={[
                      { value: "vi", label: "Tiếng Việt" },
                      { value: "en", label: "English" },
                    ]}
                  />
                  <TextInput
                    id="cv-target-position"
                    label="Vị trí (lọc CV)"
                    value={draft.targetPosition}
                    onChange={(value) =>
                      commit((current) => ({ ...current, targetPosition: value }))
                    }
                    placeholder="Marketing"
                    maxLength={150}
                  />
                </div>
              </div>
            )}

            {section === "summary" && (
              <div className="space-y-2">
                <TextArea
                  id="cv-summary"
                  label="Giới thiệu bản thân"
                  value={draft.personalInfo.summary}
                  onChange={(value) => patchInfo({ summary: value })}
                  placeholder="Mô tả ngắn gọn kinh nghiệm, thế mạnh và định hướng nghề nghiệp..."
                  rows={9}
                  maxLength={3000}
                  hint="Nên dài 3-5 câu, tập trung vào con số và thế mạnh nổi bật."
                />
                <button
                  type="button"
                  onClick={() => {
                    setSection(null);
                    setPanel("ai");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky px-2.5 py-1.5 text-[11px] font-semibold text-brand-strong transition hover:bg-brand hover:text-white"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Nhờ AI viết giúp
                </button>
              </div>
            )}

            {section === "experience" && (
              <div className="space-y-2.5">
                {draft.experiences.map((item, index) => (
                  <div
                    key={item.id ?? index}
                    className="space-y-2 rounded-xl border border-line p-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-ink">
                        Kinh nghiệm {index + 1}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() =>
                            commit((current) => {
                              const list = [...current.experiences];
                              [list[index - 1], list[index]] = [list[index], list[index - 1]];
                              return { ...current, experiences: list };
                            })
                          }
                          className="rounded p-1 text-muted transition hover:bg-sky hover:text-brand disabled:opacity-30"
                          aria-label="Đưa lên"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === draft.experiences.length - 1}
                          onClick={() =>
                            commit((current) => {
                              const list = [...current.experiences];
                              [list[index + 1], list[index]] = [list[index], list[index + 1]];
                              return { ...current, experiences: list };
                            })
                          }
                          className="rounded p-1 text-muted transition hover:bg-sky hover:text-brand disabled:opacity-30"
                          aria-label="Đưa xuống"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeExperience(index)}
                          className="rounded p-1 text-muted transition hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Xóa kinh nghiệm"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <TextInput
                      id={`exp-position-${index}`}
                      label="Chức danh"
                      value={item.position}
                      onChange={(value) => patchExperience(index, { position: value })}
                      placeholder="Frontend Developer"
                      maxLength={150}
                    />
                    <TextInput
                      id={`exp-company-${index}`}
                      label="Công ty"
                      value={item.company}
                      onChange={(value) => patchExperience(index, { company: value })}
                      placeholder="Công ty ABC"
                      maxLength={150}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <TextInput
                        id={`exp-start-${index}`}
                        label="Bắt đầu"
                        value={item.startDate}
                        onChange={(value) => patchExperience(index, { startDate: value })}
                        placeholder="03/2023"
                        maxLength={20}
                      />
                      <TextInput
                        id={`exp-end-${index}`}
                        label="Kết thúc"
                        value={item.current ? "Hiện tại" : item.endDate}
                        onChange={(value) => patchExperience(index, { endDate: value })}
                        placeholder="06/2024"
                        maxLength={20}
                        disabled={item.current}
                      />
                    </div>
                    <label className="flex items-center gap-2 text-[11px] font-medium text-ink-soft">
                      <input
                        type="checkbox"
                        checked={item.current}
                        onChange={(event) =>
                          patchExperience(index, {
                            current: event.target.checked,
                            endDate: event.target.checked ? "" : item.endDate,
                          })
                        }
                        className="h-3.5 w-3.5 accent-[#0069db]"
                      />
                      Đang làm việc tại đây
                    </label>
                    <TextArea
                      id={`exp-desc-${index}`}
                      label="Mô tả"
                      value={item.description}
                      onChange={(value) => patchExperience(index, { description: value })}
                      placeholder="- Thành tích nổi bật..."
                      rows={4}
                      maxLength={2000}
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addExperience}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line py-2 text-[11px] font-semibold text-brand transition hover:border-brand/50 hover:bg-sky"
                >
                  <Plus className="h-3.5 w-3.5" /> Thêm kinh nghiệm
                </button>
              </div>
            )}

            {section === "education" && (
              <div className="space-y-2.5">
                {draft.educations.map((item, index) => (
                  <div
                    key={item.id ?? index}
                    className="space-y-2 rounded-xl border border-line p-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-ink">
                        Học vấn {index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeEducation(index)}
                        className="rounded p-1 text-muted transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Xóa học vấn"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <TextInput
                      id={`edu-school-${index}`}
                      label="Trường"
                      value={item.school}
                      onChange={(value) => patchEducation(index, { school: value })}
                      placeholder="Đại học Bách khoa Hà Nội"
                      maxLength={150}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <TextInput
                        id={`edu-degree-${index}`}
                        label="Bằng cấp"
                        value={item.degree}
                        onChange={(value) => patchEducation(index, { degree: value })}
                        placeholder="Kỹ sư"
                        maxLength={100}
                      />
                      <TextInput
                        id={`edu-major-${index}`}
                        label="Chuyên ngành"
                        value={item.major}
                        onChange={(value) => patchEducation(index, { major: value })}
                        placeholder="Công nghệ thông tin"
                        maxLength={150}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <TextInput
                        id={`edu-start-${index}`}
                        label="Bắt đầu"
                        value={item.startDate}
                        onChange={(value) => patchEducation(index, { startDate: value })}
                        placeholder="2016"
                        maxLength={20}
                      />
                      <TextInput
                        id={`edu-end-${index}`}
                        label="Kết thúc"
                        value={item.endDate}
                        onChange={(value) => patchEducation(index, { endDate: value })}
                        placeholder="2021"
                        maxLength={20}
                      />
                    </div>
                    <TextArea
                      id={`edu-desc-${index}`}
                      label="Mô tả"
                      value={item.description}
                      onChange={(value) => patchEducation(index, { description: value })}
                      placeholder="GPA, học bổng, thành tích..."
                      rows={3}
                      maxLength={1000}
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addEducation}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line py-2 text-[11px] font-semibold text-brand transition hover:border-brand/50 hover:bg-sky"
                >
                  <Plus className="h-3.5 w-3.5" /> Thêm học vấn
                </button>
              </div>
            )}

            {section === "projects" && (
              <div className="space-y-2.5">
                {draft.projects.map((item, index) => (
                  <div
                    key={item.id ?? index}
                    className="space-y-2 rounded-xl border border-line p-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-ink">
                        Dự án {index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeProject(index)}
                        className="rounded p-1 text-muted transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Xóa dự án"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <TextInput
                      id={`prj-name-${index}`}
                      label="Tên dự án"
                      value={item.name}
                      onChange={(value) => patchProject(index, { name: value })}
                      placeholder="Website bán hàng"
                      maxLength={150}
                    />
                    <TextInput
                      id={`prj-role-${index}`}
                      label="Vai trò"
                      value={item.role}
                      onChange={(value) => patchProject(index, { role: value })}
                      placeholder="Frontend Lead"
                      maxLength={100}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <TextInput
                        id={`prj-start-${index}`}
                        label="Bắt đầu"
                        value={item.startDate}
                        onChange={(value) => patchProject(index, { startDate: value })}
                        placeholder="01/2024"
                        maxLength={20}
                      />
                      <TextInput
                        id={`prj-end-${index}`}
                        label="Kết thúc"
                        value={item.endDate}
                        onChange={(value) => patchProject(index, { endDate: value })}
                        placeholder="06/2024"
                        maxLength={20}
                      />
                    </div>
                    <TextInput
                      id={`prj-tech-${index}`}
                      label="Công nghệ"
                      value={item.technologies}
                      onChange={(value) => patchProject(index, { technologies: value })}
                      placeholder="React, Node.js"
                      maxLength={200}
                    />
                    <TextInput
                      id={`prj-link-${index}`}
                      label="Liên kết"
                      value={item.link}
                      onChange={(value) => patchProject(index, { link: value })}
                      placeholder="github.com/..."
                      maxLength={255}
                    />
                    <TextArea
                      id={`prj-desc-${index}`}
                      label="Mô tả"
                      value={item.description}
                      onChange={(value) => patchProject(index, { description: value })}
                      placeholder="- Vai trò, kết quả đạt được..."
                      rows={4}
                      maxLength={2000}
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addProject}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line py-2 text-[11px] font-semibold text-brand transition hover:border-brand/50 hover:bg-sky"
                >
                  <Plus className="h-3.5 w-3.5" /> Thêm dự án
                </button>
              </div>
            )}

            {section === "skills" && (
              <div className="space-y-2.5">
                <div className="rounded-xl border border-line bg-canvas p-2.5">
                  <p className="text-[11px] font-bold text-ink">Thêm nhanh kỹ năng</p>
                  <div className="mt-1.5 flex gap-1.5">
                    <input
                      value={skillInput}
                      onChange={(event) => setSkillInput(event.target.value)}
                      placeholder="React, SEO, Excel..."
                      className="cl-input text-[12px]"
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          const names = splitSkillInput(skillInput);
                          if (names.length > 0) {
                            addSkill(names);
                            setSkillInput("");
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const names = splitSkillInput(skillInput);
                        if (names.length > 0) {
                          addSkill(names);
                          setSkillInput("");
                        }
                      }}
                      className="cl-btn cl-btn-primary shrink-0 px-3 py-1 text-[11px]"
                    >
                      Thêm
                    </button>
                  </div>
                  <div className="mt-2 flex gap-1.5">
                    {(
                      [
                        { value: "technical", label: "Chuyên môn" },
                        { value: "soft", label: "Kỹ năng mềm" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setSkillCategory(item.value)}
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold transition",
                          skillCategory === item.value
                            ? "bg-brand text-white"
                            : "bg-white text-ink-soft ring-1 ring-line",
                        )}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {draft.skills.map((item, index) => (
                  <div
                    key={item.id ?? index}
                    className="flex items-center gap-1.5 rounded-xl border border-line p-1.5"
                  >
                    <input
                      value={item.name}
                      onChange={(event) => patchSkill(index, { name: event.target.value })}
                      placeholder="Tên kỹ năng"
                      className="cl-input min-w-0 flex-1 text-[12px]"
                    />
                    <input
                      value={item.level}
                      onChange={(event) => patchSkill(index, { level: event.target.value })}
                      placeholder="Mức độ"
                      className="cl-input w-20 text-[12px]"
                    />
                    <button
                      type="button"
                      onClick={() => removeSkill(index)}
                      className="rounded p-1 text-muted transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Xóa kỹ năng"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </aside>
        )}
      </div>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Xem trước CV"
        description={`${meta.name} · ${Math.round(completion.percent)}% hoàn thiện`}
        size="xl"
        footer={
          <div className="flex w-full items-center justify-between gap-2">
            <span className="text-[11px] text-muted">
              Bản xem trước bám sát file PDF xuất ra.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="cl-btn cl-btn-outline px-3 py-1.5 text-xs"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleExport}
                disabled={exporting}
                className="cl-btn cl-btn-primary px-3 py-1.5 text-xs disabled:opacity-60"
              >
                {exporting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                Xuất PDF
              </button>
            </div>
          </div>
        }
      >
        <div className="mx-auto max-w-[720px]">
          <CvPreview draft={draft} />
        </div>
      </Modal>
    </div>
  );
}
