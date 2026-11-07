"use client";

import { useState } from "react";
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
  Users,
  Search,
  Phone,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  UserCog,
  UserCheck,
} from "lucide-react";

const roleLabels: Record<string, string> = {
  ROLE_CANDIDATE: "Ứng viên",
  ROLE_RECRUITER: "Nhà tuyển dụng",
  ROLE_ADMIN: "Quản trị viên",
};

const roleStyles: Record<string, string> = {
  ROLE_CANDIDATE: "bg-sky text-brand border-line",
  ROLE_RECRUITER: "bg-violet-50 text-violet-700 border-violet-200",
  ROLE_ADMIN: "bg-sky text-brand-strong border-brand/20",
};

const statusLabels: Record<UserStatus, string> = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Chưa kích hoạt",
  BANNED: "Đã khóa",
};

const statusStyles: Record<UserStatus, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  INACTIVE: "bg-sky text-ink-soft border-line",
  BANNED: "bg-rose-50 text-rose-700 border-rose-200",
};

const ROLE_OPTIONS: { value: Role | ""; label: string }[] = [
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

export function UsersView() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(0);
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const [status, setStatus] = useState<UserStatus | "">("");
  const [pendingChange, setPendingChange] = useState<{
    target: User;
    next: UserStatus;
  } | null>(null);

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

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
            <Users className="h-5 w-5 text-brand" />
            Quản lý người dùng
          </h2>
          <p className="mt-1 text-sm text-muted">
            {usersQuery.isLoading ? (
              "Đang tải danh sách người dùng..."
            ) : (
              <>
                Tổng cộng{" "}
                <span className="font-semibold text-ink">{totalElements}</span>{" "}
                tài khoản khớp bộ lọc.
              </>
            )}
          </p>
        </div>

        <div className="flex w-full gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={keywordInput}
              onChange={(event) => setKeywordInput(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && submitSearch()}
              placeholder="Tìm theo tên hoặc email..."
              aria-label="Tìm người dùng"
              className="w-full rounded-xl border border-line bg-white py-2 pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/10"
            />
          </div>
          <button
            type="button"
            onClick={submitSearch}
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky"
          >
            Tìm
          </button>
        </div>
      </div>

      {/* Bộ lọc */}
      <div className="flex flex-wrap gap-2">
        <select
          value={role}
          onChange={(event) => {
            setRole(event.target.value as Role | "");
            setPage(0);
          }}
          aria-label="Lọc theo vai trò"
          className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-ink-soft focus:border-brand focus:outline-none"
        >
          {ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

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
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {(keyword || role || status) && (
          <button
            type="button"
            onClick={() => {
              setKeyword("");
              setKeywordInput("");
              setRole("");
              setStatus("");
              setPage(0);
            }}
            className="rounded-lg bg-sky px-3 py-2 text-xs font-semibold text-ink-soft transition hover:bg-line"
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
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] ">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-canvas text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Người dùng</th>
                  <th className="hidden px-5 py-3 font-semibold md:table-cell">
                    Liên hệ
                  </th>
                  <th className="px-5 py-3 font-semibold">Vai trò</th>
                  <th className="hidden px-5 py-3 font-semibold lg:table-cell">
                    Ngày tham gia
                  </th>
                  <th className="px-5 py-3 font-semibold">Trạng thái</th>
                  <th className="px-5 py-3 text-right font-semibold">
                    Thay đổi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-sky"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky font-bold text-brand">
                          {initials(item.fullName)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">
                            {item.fullName}
                          </p>
                          <p className="truncate text-xs text-muted">
                            {item.email}
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted md:hidden">
                            <span>{item.phone || "Chưa có SĐT"}</span>
                            <span aria-hidden>·</span>
                            <span>{formatDate(item.createdAt)}</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-5 py-4 md:table-cell">
                      <span className="flex items-center gap-1.5 text-xs text-muted">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-muted" />
                        {item.phone || "Chưa cập nhật SĐT"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          roleStyles[item.role] ||
                          "border-line bg-sky text-ink-soft"
                        }`}
                      >
                        {item.role === "ROLE_ADMIN" ? (
                          <ShieldCheck className="h-3 w-3" />
                        ) : item.role === "ROLE_RECRUITER" ? (
                          <UserCog className="h-3 w-3" />
                        ) : (
                          <UserCheck className="h-3 w-3" />
                        )}
                        {roleLabels[item.role] || item.role}
                      </span>
                    </td>
                    <td className="hidden px-5 py-4 text-xs text-muted lg:table-cell">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          statusStyles[item.status] ||
                          "border-line bg-sky text-ink-soft"
                        }`}
                      >
                        {statusLabels[item.status] || item.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {item.role === "ROLE_ADMIN" ? (
                        <span className="text-xs italic text-muted">
                          Không thể thay đổi
                        </span>
                      ) : (
                        <select
                          value={item.status}
                          onChange={(event) =>
                            setPendingChange({
                              target: item,
                              next: event.target.value as UserStatus,
                            })
                          }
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
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        totalElements={totalElements}
        pageSize={PAGE_SIZE}
        itemLabel="tài khoản"
        onChange={setPage}
      />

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
              className="rounded-lg px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-sky disabled:opacity-60"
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
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-70 ${
                pendingChange?.next === "BANNED"
                  ? "bg-rose-600 hover:bg-rose-700"
                  : "bg-emerald-600 hover:bg-emerald-700"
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
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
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
