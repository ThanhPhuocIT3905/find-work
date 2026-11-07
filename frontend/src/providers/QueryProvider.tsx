"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { AxiosError } from "axios";

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 2 * 60 * 1000, // Cache dữ liệu 2 phút
            gcTime: 10 * 60 * 1000,
            retry: (failureCount, error) => {
              const status = (error as AxiosError)?.response?.status;
              // Không thử lại các lỗi xác thực / quyền / không tìm thấy
              if (status === 401 || status === 403 || status === 404)
                return false;
              return failureCount < 1;
            },
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
