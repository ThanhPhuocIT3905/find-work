"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useLanguage } from "@/context/LanguageContext";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import type {
  NotificationItem,
  NotificationListResponse,
  NotificationType,
} from "@/types/notification";
import { cn } from "@/lib/utils";
import {
  Bell,
  Briefcase,
  Building2,
  CalendarCheck,
  CalendarClock,
  CalendarX2,
  CheckCheck,
  CheckCircle2,
  FileText,
  Info,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";

function formatRelativeTime(
  iso: string,
  t: ReturnType<typeof useTranslations<"notifications">>,
  locale: "vi" | "en",
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return t("justNow");
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return t("minutesAgo", { count: diffMin });
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return t("hoursAgo", { count: diffHour });
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return t("daysAgo", { count: diffDay });
  return date.toLocaleDateString(locale === "en" ? "en-US" : "vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function getNotificationVisual(type: NotificationType | string) {
  switch (type) {
    case "APPLICATION_RECEIVED":
      return {
        icon: Briefcase,
        bg: "bg-blue-50 text-blue-600 border-blue-200",
      };
    case "APPLICATION_STATUS_CHANGED":
      return {
        icon: CheckCircle2,
        bg: "bg-emerald-50 text-emerald-600 border-emerald-200",
      };
    case "INTERVIEW_SCHEDULED":
      return {
        icon: CalendarClock,
        bg: "bg-indigo-50 text-indigo-600 border-indigo-200",
      };
    case "INTERVIEW_UPDATED":
      return {
        icon: CalendarCheck,
        bg: "bg-amber-50 text-amber-600 border-amber-200",
      };
    case "INTERVIEW_CANCELLED":
      return {
        icon: CalendarX2,
        bg: "bg-rose-50 text-rose-600 border-rose-200",
      };
    case "JOB_APPROVED":
      return {
        icon: CheckCircle2,
        bg: "bg-emerald-50 text-emerald-600 border-emerald-200",
      };
    case "JOB_REJECTED":
      return {
        icon: ShieldAlert,
        bg: "bg-rose-50 text-rose-600 border-rose-200",
      };
    case "COMPANY_VERIFIED":
      return {
        icon: ShieldCheck,
        bg: "bg-emerald-50 text-emerald-600 border-emerald-200",
      };
    case "COMPANY_CLAIM_REQUESTED":
    case "COMPANY_CLAIM_APPROVED":
    case "COMPANY_CLAIM_REJECTED":
      return {
        icon: Building2,
        bg: "bg-purple-50 text-purple-600 border-purple-200",
      };
    case "CV_PARSED":
      return {
        icon: FileText,
        bg: "bg-sky text-brand border-sky-200",
      };
    case "SYSTEM":
    default:
      return {
        icon: Info,
        bg: "bg-slate-50 text-slate-600 border-slate-200",
      };
  }
}

export function NotificationBell({ className }: { className?: string }) {
  const t = useTranslations("notifications");
  const { locale } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  // Query danh sách thông báo
  const notificationsQuery = useQuery<NotificationListResponse>({
    queryKey: ["notifications", unreadOnly],
    queryFn: async () => {
      const res = await api.get<NotificationListResponse>("/notifications", {
        params: { unreadOnly, page: 0, size: 20 },
      });
      return res.data;
    },
    enabled: !!user,
    refetchInterval: 30000,
  });

  // Đánh dấu đã đọc 1 thông báo
  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  // Đánh dấu đã đọc tất cả
  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await api.post("/notifications/read-all");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  // Xóa 1 thông báo
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/notifications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  if (!user) return null;

  const unreadCount = notificationsQuery.data?.unreadCount ?? 0;
  const items = notificationsQuery.data?.items ?? [];

  const roleMeta =
    user.role === "ROLE_RECRUITER"
      ? {
          badge: t("recruiterBadge"),
          emptyHint: t("recruiterEmpty"),
          links: [
            { label: t("recruiterActionApplications"), href: "/recruiter/applications" },
            { label: t("recruiterActionInterviews"), href: "/recruiter/interviews" },
          ],
        }
      : user.role === "ROLE_ADMIN"
        ? {
            badge: t("adminBadge"),
            emptyHint: t("adminEmpty"),
            links: [
              { label: t("adminActionModeration"), href: "/admin/moderation" },
              { label: t("adminActionJobs"), href: "/admin/jobs" },
            ],
          }
        : {
            badge: t("candidateBadge"),
            emptyHint: t("candidateEmpty"),
            links: [
              {
                label: t("candidateActionApplications"),
                href: "/candidate/applications",
              },
              { label: t("candidateActionProfile"), href: "/candidate/profile" },
            ],
          };

  const handleSelectNotification = (item: NotificationItem) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }
    setOpen(false);
    if (item.targetUrl) {
      router.push(item.targetUrl);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "relative flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-ink-soft transition hover:border-brand/40 hover:bg-sky hover:text-brand",
          open && "border-brand/40 bg-sky text-brand",
          className,
        )}
        aria-label={t("bellAria")}
        aria-expanded={open}
      >
        <Bell className="h-[18px] w-[18px]" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white shadow-sm ring-2 ring-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-2xl border border-line bg-white shadow-2xl shadow-slate-900/15 sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-[380px]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-line bg-canvas px-4 py-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-ink">{t("title")}</h3>
              <span className="rounded-md bg-sky px-1.5 py-0.5 text-[10px] font-bold text-brand">
                {roleMeta.badge}
              </span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
                  {t("newBadge", { count: unreadCount })}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllReadMutation.mutate()}
                disabled={markAllReadMutation.isPending}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand transition hover:bg-sky disabled:opacity-50"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                {t("markAllRead")}
              </button>
            )}
          </div>

          {/* Filter tabs */}
          <div className="flex items-center gap-1.5 border-b border-line px-4 py-2">
            <button
              type="button"
              onClick={() => setUnreadOnly(false)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                !unreadOnly
                  ? "bg-brand text-white"
                  : "text-ink-soft hover:bg-canvas",
              )}
            >
              {t("all")}
            </button>
            <button
              type="button"
              onClick={() => setUnreadOnly(true)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                unreadOnly
                  ? "bg-brand text-white"
                  : "text-ink-soft hover:bg-canvas",
              )}
            >
              {unreadCount > 0 ? t("unread", { count: unreadCount }) : t("unreadSimple")}
            </button>
          </div>

          {/* List */}
          <div className="max-h-[400px] divide-y divide-line overflow-y-auto">
            {notificationsQuery.isLoading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-xs text-muted">
                <Loader2 className="h-4 w-4 animate-spin text-brand" />
                {t("loading")}
              </div>
            ) : items.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-canvas text-muted">
                  <Bell className="h-5 w-5" />
                </div>
                <p className="text-xs font-semibold text-ink">
                  {unreadOnly ? t("allRead") : t("noNotifications")}
                </p>
                <p className="mt-0.5 text-[11px] text-muted">
                  {roleMeta.emptyHint}
                </p>
              </div>
            ) : (
              items.map((item) => {
                const visual = getNotificationVisual(item.type);
                const Icon = visual.icon;
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "group relative flex items-start gap-3 px-4 py-3 transition hover:bg-slate-50",
                      !item.isRead && "bg-sky/35",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectNotification(item)}
                      className="flex min-w-0 flex-1 items-start gap-3 text-left"
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border",
                          visual.bg,
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span
                            className={cn(
                              "line-clamp-1 text-xs text-ink",
                              !item.isRead ? "font-bold" : "font-semibold",
                            )}
                          >
                            {item.title}
                          </span>
                          {!item.isRead && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand" />
                          )}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-ink-soft">
                          {item.message}
                        </span>
                        <span className="mt-1 block text-[10px] font-medium text-muted">
                          {formatRelativeTime(item.createdAt, t, locale)}
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        deleteMutation.mutate(item.id);
                      }}
                      title={t("deleteAria")}
                      className="mt-0.5 shrink-0 rounded-lg p-1 text-muted opacity-0 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
