"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Job } from "@/types/job";

const STORAGE_KEY = "findwork:saved-jobs";
const CHANGE_EVENT = "findwork:saved-jobs-changed";
const EMPTY: SavedJob[] = [];

export interface SavedJob {
  job: Job;
  savedAt: string;
}

function isSavedJob(value: unknown): value is SavedJob {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<SavedJob>;
  return (
    !!candidate.job &&
    typeof candidate.job === "object" &&
    typeof candidate.job.id === "string" &&
    typeof candidate.job.title === "string"
  );
}

function parseSavedJobs(raw: string | null): SavedJob[] {
  if (!raw) return EMPTY;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    const items = parsed.filter(isSavedJob);
    return items.length > 0 ? items : EMPTY;
  } catch {
    return EMPTY;
  }
}

// Cache theo chuỗi raw để getSnapshot trả về cùng một tham chiếu giữa các lần render.
let cachedRaw: string | null | undefined;
let cachedItems: SavedJob[] = EMPTY;

function getSnapshot(): SavedJob[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedItems = parseSavedJobs(raw);
  }
  return cachedItems;
}

function getServerSnapshot(): SavedJob[] {
  return EMPTY;
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function readSavedJobs(): SavedJob[] {
  if (typeof window === "undefined") return EMPTY;
  return getSnapshot();
}

function writeSavedJobs(items: SavedJob[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Bỏ qua khi trình duyệt chặn localStorage (chế độ riêng tư, hết dung lượng...).
  }
}

/**
 * Lưu / bỏ lưu tin tuyển dụng vào localStorage để dùng chung giữa các component.
 * Dùng useSyncExternalStore để đọc dữ liệu an toàn với SSR và tự đồng bộ giữa các tab.
 */
export function useSavedJobs() {
  const saved = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const isSaved = useCallback(
    (jobId: string) => saved.some((item) => item.job.id === jobId),
    [saved],
  );

  const save = useCallback((job: Job) => {
    const current = readSavedJobs();
    if (current.some((item) => item.job.id === job.id)) return;
    writeSavedJobs([{ job, savedAt: new Date().toISOString() }, ...current]);
  }, []);

  const remove = useCallback((jobId: string) => {
    const current = readSavedJobs();
    writeSavedJobs(current.filter((item) => item.job.id !== jobId));
  }, []);

  const toggle = useCallback((job: Job): boolean => {
    const current = readSavedJobs();
    const exists = current.some((item) => item.job.id === job.id);
    if (exists) {
      writeSavedJobs(current.filter((item) => item.job.id !== job.id));
      return false;
    }
    writeSavedJobs([{ job, savedAt: new Date().toISOString() }, ...current]);
    return true;
  }, []);

  const clear = useCallback(() => writeSavedJobs([]), []);

  return { saved, isSaved, save, remove, toggle, clear };
}
