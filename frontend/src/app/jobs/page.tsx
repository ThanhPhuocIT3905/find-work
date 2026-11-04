"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Job, PageResponse } from "@/types/job";
import { JobCard } from "@/components/jobs/JobCard";
import { Search, MapPin, Filter, Loader2, ChevronLeft, ChevronRight, RotateCcw, Briefcase } from "lucide-react";

const POPULAR_SKILLS = ["Java", "Spring Boot", "React", "Next.js", "PostgreSQL", "Docker", "Node.js", "TypeScript"];

function JobsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialKeyword = searchParams.get("keyword") || "";
  const initialLocation = searchParams.get("location") || "";
  const initialJobType = searchParams.get("jobType") || "";
  const initialSkill = searchParams.get("skill") || "";
  const initialPage = Number(searchParams.get("page")) || 0;

  const [keyword, setKeyword] = useState(initialKeyword);
  const [location, setLocation] = useState(initialLocation);
  const [jobType, setJobType] = useState(initialJobType);
  const [skill, setSkill] = useState(initialSkill);
  const [page, setPage] = useState(initialPage);

  // Gọi API lấy danh sách việc làm
  const { data, isLoading } = useQuery({
    queryKey: ["jobs", keyword, location, jobType, skill, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (keyword) params.append("keyword", keyword);
      if (location) params.append("location", location);
      if (jobType) params.append("jobType", jobType);
      if (skill) params.append("skill", skill);
      params.append("page", page.toString());
      params.append("size", "9");

      const res = await api.get<PageResponse<Job>>(`/public/jobs?${params.toString()}`);
      return res.data;
    },
  });

  // Xử lý an toàn dữ liệu phân trang từ Spring Boot
  const totalElements = data?.totalElements ?? data?.page?.totalElements ?? 0;
  const totalPages = data?.totalPages ?? data?.page?.totalPages ?? 1;

  const applyFilters = (customSkill?: string) => {
    setPage(0);
    const activeSkill = customSkill !== undefined ? customSkill : skill;
    const params = new URLSearchParams();
    if (keyword) params.append("keyword", keyword);
    if (location) params.append("location", location);
    if (jobType) params.append("jobType", jobType);
    if (activeSkill) params.append("skill", activeSkill);
    params.append("page", "0");
    router.push(`/jobs?${params.toString()}`);
  };

  const handleSkillToggle = (selectedSkill: string) => {
    const nextSkill = skill === selectedSkill ? "" : selectedSkill;
    setSkill(nextSkill);
    applyFilters(nextSkill);
  };

  const resetFilters = () => {
    setKeyword("");
    setLocation("");
    setJobType("");
    setSkill("");
    setPage(0);
    router.push("/jobs");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Header tìm kiếm */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2.5 border border-slate-200 px-3.5 py-2.5 rounded-xl bg-slate-50/50 focus-within:bg-white focus-within:border-blue-500 transition">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Tìm theo chức danh, từ khóa, công ty..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            className="w-full text-sm bg-transparent focus:outline-none text-slate-900"
          />
        </div>

        <div className="md:w-1/4 flex items-center gap-2.5 border border-slate-200 px-3.5 py-2.5 rounded-xl bg-slate-50/50 focus-within:bg-white focus-within:border-blue-500 transition">
          <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Địa điểm (Đà Nẵng, Hà Nội...)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            className="w-full text-sm bg-transparent focus:outline-none text-slate-900"
          />
        </div>

        <button
          onClick={() => applyFilters()}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition shadow-sm shrink-0"
        >
          Tìm kiếm
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* 2. Sidebar Bộ lọc bên trái */}
        <aside className="space-y-6 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs h-fit">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <Filter className="w-4 h-4 text-blue-600" />
              <span>Bộ lọc tìm kiếm</span>
            </h3>
            {(keyword || location || jobType || skill) && (
              <button
                onClick={resetFilters}
                className="text-xs text-rose-600 hover:underline flex items-center gap-1 font-medium"
              >
                <RotateCcw className="w-3 h-3" />
                Xóa lọc
              </button>
            )}
          </div>

          {/* Loại hình làm việc */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Hình thức làm việc
            </label>
            <select
              value={jobType}
              onChange={(e) => {
                setJobType(e.target.value);
              }}
              className="w-full border border-slate-200 rounded-xl p-2.5 text-sm text-slate-700 bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="">Tất cả hình thức</option>
              <option value="FULL_TIME">Toàn thời gian (Full-time)</option>
              <option value="PART_TIME">Bán thời gian (Part-time)</option>
              <option value="REMOTE">Làm việc từ xa (Remote)</option>
              <option value="HYBRID">Linh hoạt (Hybrid)</option>
              <option value="INTERNSHIP">Thực tập sinh (Internship)</option>
            </select>
          </div>

          {/* Kỹ năng phổ biến */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Kỹ năng nổi bật
            </label>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_SKILLS.map((item) => {
                const isActive = skill.toLowerCase() === item.toLowerCase();
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleSkillToggle(item)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                      isActive
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => applyFilters()}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition shadow-xs"
          >
            Áp dụng bộ lọc
          </button>
        </aside>

        {/* 3. Danh sách Công việc */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">
              Tìm thấy <strong className="text-slate-900 font-bold">{totalElements}</strong> việc làm phù hợp
            </span>
          </div>

          {isLoading ? (
            <div className="py-24 flex flex-col items-center justify-center text-slate-400 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <span className="text-sm">Đang tải danh sách việc làm...</span>
            </div>
          ) : data?.content && data.content.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.content.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-16 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <Briefcase className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-slate-800">Không tìm thấy việc làm phù hợp</h4>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                Hiện tại chưa có công việc nào thỏa mãn toàn bộ tiêu chí tìm kiếm của bạn. Hãy thử xóa bớt bộ lọc.
              </p>
              <button
                onClick={resetFilters}
                className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl text-xs font-semibold transition"
              >
                Xem tất cả việc làm
              </button>
            </div>
          )}

          {/* Phân trang (Pagination) */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                disabled={page === 0}
                onClick={() => {
                  setPage((p) => Math.max(0, p - 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="p-2 border border-slate-200 rounded-xl disabled:opacity-40 hover:bg-slate-100 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm text-slate-600 font-medium px-4">
                Trang <strong className="text-slate-900">{page + 1}</strong> / {totalPages}
              </span>
              <button
                disabled={page >= totalPages - 1}
                onClick={() => {
                  setPage((p) => p + 1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="p-2 border border-slate-200 rounded-xl disabled:opacity-40 hover:bg-slate-100 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-500">Đang nạp dữ liệu...</div>}>
      <JobsContent />
    </Suspense>
  );
}
