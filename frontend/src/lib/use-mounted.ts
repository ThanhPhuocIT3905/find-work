"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Trả về false khi SSR/hydration và true sau khi đã mount ở client.
 * Dùng để tránh hydration mismatch khi đọc dữ liệu chỉ có ở trình duyệt.
 */
export function useMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}
