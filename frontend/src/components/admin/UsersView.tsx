"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { Role, User, UserStatus } from "@/types/auth";
import { PageResponse } from "@/types/job";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate, initials } from "@/lib/format";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import {
  AlertTriangle,
  Calendar,
  Eye,
  Loader2,
  Lock,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  Unlock,
  UserCheck,
  UserCog,
  Users,
} from "lucide-react";

const roleLabels: Record<string, string> = {
  ROLE_CANDIDATE: "Ứng viên",
  ROLE_RECRUITER: "Nhà tuyển dụng",
  ROLE_ADMIN: "Quản trị viên",
};

const roleStyles: Record<string, string> = {
  ROLE_CANDIDATE: "bg-sky text-brand border-line",
  ROLE_RECRUITER: "bg-canvas text-ink-soft border-line",
  ROLE_ADMIN: "bg-sky text-brand-strong border-brand/20",
};

const statusLabels: Record<UserStatus, string> = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Chưa kích hoạt",
  BANNED: "Đã khóa",
};

const statusStyles: Record<UserStatus, string> = {
  ACTIVE: "bg-emerald-50 text-success border-emerald-200",
  INACTIVE: "bg-sky text-ink-soft border-line",
  BANNED: "bg-rose-50 text-rose-700 border-rose-200",
};

const ROLE_TABS: { value: Role | ""; label: string }[] = [
  { value: "", label: "Tất cả vai trò" },
  { value: "ROLE_CANDIDATE", label: "Ứng viên" },
  { value: "ROLE_RECRUITER", label: "Nhà tuyển dụng" },
  { value: "ROLE_ADMIN", label: "Quản trị viên" },
];

const STATUS_OPTIONS: { value: UserStatus | ""; label: string }[] = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "ACTIVE", label: "Đang hoạt động" },
  { value: "INACTIVE", label: "Chưa kích hoạt" },
  { value: "BANNED", label: "Đã khóa" },
];

const PAGE_SIZE = 10;

function parseInitialRole(raw: string | null): Role | "" {
  if (
    raw === "ROLE_CANDIDATE" ||
    raw === "ROLE_RECRUITER" ||
    raw === "ROLE_ADMIN"
  ) {
    return raw;
  }
  return "";
}

function parseInitialStatus(raw: string | null): UserStatus | "" {
  if (raw === "ACTIVE" || raw === "INACTIVE" || raw === "BANNED") {
    return raw;
  }
  return "";
}

export function UsersView() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();

  const urlRole = parseInitialRole(searchParams.get("role"));
  const urlStatus = parseInitialStatus(searchParams.get("status"));
  const urlKeyword = searchParams.get("keyword")?.trim() ?? "";

  const [page, setPage] = useState(0);
  const [keywordInput, setKeywordInput] = useState(urlKeyword);
  const [keyword, setKeyword] = useState(urlKeyword);
  const [role, setRole] = useState<Role | "">(urlRole);
  const [status, setStatus] = useState<UserStatus | "">(urlStatus);

  const [pendingChange, setPendingChange] = useState<{
    target: User;
    next: UserStatus;
  } | null>(null);
  const [detailUser, setDetailUser] = useState<User | null>(null);

  // Đồng bộ khi điều hướng từ Dashboard sang /admin/users?status=BANNED
  useEffect(() => {
    setRole(urlRole);
    setStatus(urlStatus);
    if (urlKeyword) {
      setKeyword(urlKeyword);
      setKeywordInput(urlKeyword);
    }
    setPage(0);
  }, [urlRole, urlStatus, urlKeyword]);

  const usersQuery = useQuery<PageResponse<User>>({
    queryKey: ["admin-users", keyword, role, status, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (keyword) params.append("keyword", keyword);
      if (role) params.append("role", role);
      if (status) params.append("status", status);
      params.append("page", String(page));
      params.append("size", String(PAGE_SIZE));
      const res = await api.get<PageResponse<User>>(
        `/admin/users?${params.toString()}`,
      );
      return res.data;
    },
    enabled: !!user,
    retry: false,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      userId,
      next,
    }: {
      userId: string;
      next: UserStatus;
    }) => {
      const res = await api.patch<User>(`/admin/users/${userId}/status`, {
        status: next,
      });
      return res.data;
    },
    onSuccess: (updated) => {
      toast.success(
        `Đã chuyển tài khoản ${updated.email} sang trạng thái "${statusLabels[updated.status]}".`,
      );
      setPendingChange(null);
      if (detailUser && detailUser.id === updated.id) {
        setDetailUser(updated);
      }
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard-stats"] });
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, "Không thể cập nhật trạng thái người dùng."),
      );
    },
  });

  const users = usersQuery.data?.content ?? [];
  const totalElements = usersQuery.data?.totalElements ?? 0;
  const totalPages = usersQuery.data?.totalPages ?? 0;

  const submitSearch = () => {
    setKeyword(keywordInput.trim());
    setPage(0);
  };

  const resetFilters = () => {
    setKeyword("");
    setKeywordInput("");
    setRole("");
    setStatus("");
    setPage(0);
  };

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-ink">Quản lý người dùng</h2>
          <p className="mt-1 text-sm text-ink-soft">
            {usersQuery.isLoading ? (
              "Đang tải danh sách tài khoản..."
            ) : (
              <>
                <span className="font-semibold text-ink">{totalElements}</span>{" "}
                tài khoản khớp bộ lọc
              </>
            )}
          </p>
        </div>

        <div className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={keywordInput}
              onChange={(event) => setKeywordInput(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && submitSearch()}
              placeholder="Tìm theo tên, email hoặc SĐT..."
              aria-label="Tìm người dùng"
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
      </div>

      {/* Filters bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* Role tabs */}
          <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-white p-1">
            {ROLE_TABS.map((tab) => (
              <button
                key={tab.value || "all"}
                type="button"
                onClick={() => {
                  setRole(tab.value);
                  setPage(0);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  role === tab.value
                    ? "bg-brand text-white shadow-sm"
                    : "text-ink-soft hover:bg-canvas hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Status select */}
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as UserStatus | "");
              setPage(0);
            }}
            aria-label="Lọc theo trạng thái"
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-ink-soft focus:border-brand focus:outline-none"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value || "all"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {(keyword || role || status) && (
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted transition hover:bg-canvas hover:text-ink"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {usersQuery.isLoading ? (
        <LoadingState message="Đang tải danh sách người dùng..." />
      ) : usersQuery.isError ? (
        <ErrorState
          title="Không tải được danh sách người dùng"
          message={getApiErrorMessage(
            usersQuery.error,
            "Vui lòng thử lại sau.",
          )}
          onRetry={() => usersQuery.refetch()}
        />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Không có người dùng phù hợp"
          description="Thử xóa bộ lọc hoặc dùng từ khóa tìm kiếm khác."
        />
      ) : (
        <div className="space-y-4">
          {/* ── MOBILE CARD VIEW (< md) ── */}
          <div className="space-y-3 md:hidden">
            {users.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky font-bold text-brand">
                    {item.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.avatarUrl}
                        alt={item.fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials(item.fullName)
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">
                      {item.fullName}
                    </p>
                    <p className="truncate text-xs text-muted">{item.email}</p>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                          roleStyles[item.role] ||
                          "border-line bg-sky text-ink-soft"
                        }`}
                      >
                        {item.role === "ROLE_ADMIN" ? (
                          <ShieldCheck className="h-3 w-3 shrink-0" />
                        ) : item.role === "ROLE_RECRUITER" ? (
                          <UserCog className="h-3 w-3 shrink-0" />
                        ) : (
                          <UserCheck className="h-3 w-3 shrink-0" />
                        )}
                        {roleLabels[item.role] || item.role}
                      </span>

                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                          statusStyles[item.status] ||
                          "border-line bg-sky text-ink-soft"
                        }`}
                      >
                        {statusLabels[item.status] || item.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Meta details */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-muted" />
                    {item.phone || "Chưa cập nhật SĐT"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-muted" />
                    {formatDate(item.createdAt)}
                  </span>
                </div>

                {/* Mobile Actions */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                  <button
                    type="button"
                    onClick={() => setDetailUser(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:bg-canvas hover:text-ink"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Chi tiết
                  </button>

                  {item.role === "ROLE_ADMIN" ? (
                    <span className="text-xs italic text-muted">
                      Tài khoản Quản trị
                    </span>
                  ) : (
                    <div className="flex items-center gap-2">
                      {item.status === "BANNED" ? (
                        <button
                          type="button"
                          onClick={() =>
                            setPendingChange({ target: item, next: "ACTIVE" })
                          }
                          disabled={updateStatusMutation.isPending}
                          className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                        >
                          <Unlock className="h-3.5 w-3.5" />
                          Mở khóa
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setPendingChange({ target: item, next: "BANNED" })
                          }
                          disabled={updateStatusMutation.isPending}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-danger transition hover:bg-rose-100 disabled:opacity-60"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          Khóa
                        </button>
                      )}

                      <select
                        value={item.status}
                        onChange={(event) => {
                          const next = event.target.value as UserStatus;
                          if (next !== item.status) {
                            setPendingChange({ target: item, next });
                          }
                        }}
                        disabled={updateStatusMutation.isPending}
                        aria-label={`Trạng thái tài khoản ${item.fullName}`}
                        className="rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-soft focus:ring-2 focus:ring-brand/50 focus:outline-none disabled:opacity-60"
                      >
                        {STATUS_OPTIONS.filter((option) => option.value).map(
                          (option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ),
                        )}
                      </select>
                    </div>
                  )}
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
                    <th className="px-4 py-3">Người dùng</th>
                    <th className="px-4 py-3">Số điện thoại</th>
                    <th className="px-4 py-3">Vai trò</th>
                    <th className="hidden px-4 py-3 lg:table-cell">
                      Ngày tham gia
                    </th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {users.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-canvas"
                    >
                      <td className="max-w-[260px] px-4 py-3.5 xl:max-w-[320px]">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky text-xs font-bold text-brand">
                            {item.avatarUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.avatarUrl}
                                alt={item.fullName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              initials(item.fullName)
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p
                              className="truncate font-semibold text-ink"
                              title={item.fullName}
                            >
                              {item.fullName}
                            </p>
                            <p
                              className="truncate text-xs text-muted"
                              title={item.email}
                            >
                              {item.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span className="flex items-center gap-1.5 text-xs text-ink-soft">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-muted" />
                          {item.phone || "Chưa cập nhật"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            roleStyles[item.role] ||
                            "border-line bg-sky text-ink-soft"
                          }`}
                        >
                          {item.role === "ROLE_ADMIN" ? (
                            <ShieldCheck className="h-3 w-3 shrink-0" />
                          ) : item.role === "ROLE_RECRUITER" ? (
                            <UserCog className="h-3 w-3 shrink-0" />
                          ) : (
                            <UserCheck className="h-3 w-3 shrink-0" />
                          )}
                          {roleLabels[item.role] || item.role}
                        </span>
                      </td>

                      <td className="hidden whitespace-nowrap px-4 py-3.5 text-xs text-muted lg:table-cell">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          {formatDate(item.createdAt)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            statusStyles[item.status] ||
                            "border-line bg-sky text-ink-soft"
                          }`}
                        >
                          {statusLabels[item.status] || item.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailUser(item)}
                            title="Xem chi tiết tài khoản"
                            className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-muted transition hover:bg-canvas hover:text-ink"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Xem
                          </button>

                          {item.role === "ROLE_ADMIN" ? (
                            <span className="px-2 text-xs italic text-muted">
                              Mặc định
                            </span>
                          ) : (
                            <select
                              value={item.status}
                              onChange={(event) => {
                                const next = event.target.value as UserStatus;
                                if (next !== item.status) {
                                  setPendingChange({
                                    target: item,
                                    next,
                                  });
                                }
                              }}
                              disabled={updateStatusMutation.isPending}
                              aria-label={`Trạng thái tài khoản ${item.fullName}`}
                              className="rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-soft focus:ring-2 focus:ring-brand/50 focus:outline-none disabled:opacity-60"
                            >
                              {STATUS_OPTIONS.filter(
                                (option) => option.value,
                              ).map((option) => (
                                <option
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          )}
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
            itemLabel="tài khoản"
            onChange={setPage}
          />
        </div>
      )}

      {/* Modal chi tiết tài khoản */}
      <Modal
        open={!!detailUser}
        onClose={() => setDetailUser(null)}
        title="Thông tin tài khoản"
        description={detailUser?.email}
        size="md"
        footer={
          detailUser ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              {detailUser.role !== "ROLE_ADMIN" ? (
                <div className="flex items-center gap-2">
                  {detailUser.status === "BANNED" ? (
                    <button
                      type="button"
                      onClick={() =>
                        setPendingChange({
                          target: detailUser,
                          next: "ACTIVE",
                        })
                      }
                      disabled={updateStatusMutation.isPending}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <Unlock className="h-3.5 w-3.5" />
                      Mở khóa tài khoản
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setPendingChange({
                          target: detailUser,
                          next: "BANNED",
                        })
                      }
                      disabled={updateStatusMutation.isPending}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-danger transition hover:bg-rose-100 disabled:opacity-60"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Khóa tài khoản
                    </button>
                  )}
                </div>
              ) : (
                <span className="text-xs italic text-muted">
                  Tài khoản Quản trị viên không thể bị khóa.
                </span>
              )}

              <button
                type="button"
                onClick={() => setDetailUser(null)}
                className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
              >
                Đóng
              </button>
            </div>
          ) : undefined
        }
      >
        {detailUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 rounded-xl border border-line bg-canvas p-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand text-sm font-bold text-white">
                {detailUser.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={detailUser.avatarUrl}
                    alt={detailUser.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials(detailUser.fullName)
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold text-ink">
                  {detailUser.fullName}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  {detailUser.email}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-white p-3">
                <p className="text-muted">Vai trò hệ thống</p>
                <p className="mt-1 font-semibold text-ink">
                  {roleLabels[detailUser.role] || detailUser.role}
                </p>
              </div>

              <div className="rounded-xl border border-line bg-white p-3">
                <p className="text-muted">Trạng thái hiện tại</p>
                <div className="mt-1">
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      statusStyles[detailUser.status] ||
                      "border-line bg-sky text-ink-soft"
                    }`}
                  >
                    {statusLabels[detailUser.status] || detailUser.status}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-line bg-white p-3">
                <p className="text-muted">Số điện thoại</p>
                <p className="mt-1 font-medium text-ink">
                  {detailUser.phone || "Chưa cập nhật"}
                </p>
              </div>

              <div className="rounded-xl border border-line bg-white p-3">
                <p className="text-muted">Ngày tham gia</p>
                <p className="mt-1 font-medium text-ink">
                  {formatDate(detailUser.createdAt)}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Xác nhận đổi trạng thái */}
      <Modal
        open={!!pendingChange}
        onClose={() =>
          !updateStatusMutation.isPending && setPendingChange(null)
        }
        title="Thay đổi trạng thái tài khoản?"
        description={pendingChange?.target.email}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setPendingChange(null)}
              disabled={updateStatusMutation.isPending}
              className="rounded-xl border border-line bg-white px-4 py-2 text-xs font-semibold text-ink-soft transition hover:bg-canvas disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={() =>
                pendingChange &&
                updateStatusMutation.mutate({
                  userId: pendingChange.target.id,
                  next: pendingChange.next,
                })
              }
              disabled={updateStatusMutation.isPending}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-70 ${
                pendingChange?.next === "BANNED"
                  ? "bg-rose-600 hover:bg-rose-700"
                  : "bg-brand hover:bg-brand-strong"
              }`}
            >
              {updateStatusMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Xác nhận
            </button>
          </>
        }
      >
        {pendingChange && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Tài khoản <strong>{pendingChange.target.fullName}</strong> sẽ được
              chuyển sang <strong>{statusLabels[pendingChange.next]}</strong>.
              {pendingChange.next === "BANNED" &&
                " Người dùng bị khóa sẽ không thể đăng nhập cho đến khi được mở lại."}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
