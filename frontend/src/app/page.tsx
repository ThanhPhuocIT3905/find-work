"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Job, PageResponse } from "@/types/job";
import { JobCard } from "@/components/jobs/JobCard";
import { Search, MapPin, Sparkles, ArrowRight, Loader2, Code2, ShieldCheck, Zap, Users, Building2 } from "lucide-react";
import Link from "next/link";

const CATEGORIES = [
  { name: "Backend Developer", count: "120+ việc", icon: Code2, query: "Backend" },
  { name: "Frontend Developer", count: "90+ việc", icon: Zap, query: "Frontend" },
  { name: "Fullstack / DevOps", count: "65+ việc", icon: ShieldCheck, query: "Fullstack" },
  { name: "Data / AI / Cloud", count: "45+ việc", icon: Sparkles, query: "AI" },
];

export default function HomePage() {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  // Gọi API lấy việc làm mới nhất
  const { data, isLoading } = useQuery({
    queryKey: ["home-jobs"],
    queryFn: async () => {
      const res = await api.get<PageResponse<Job>>("/public/jobs?page=0&size=6");
      return res.data;
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.append("keyword", keyword.trim());
    if (location.trim()) params.append("location", location.trim());
    router.push(`/jobs?${params.toString()}`);
  };

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero Section với Thanh tìm kiếm lớn */}
      <section className="relative bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 text-white py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 bg-blue-500/30 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-semibold text-blue-200 border border-blue-400/20 shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Nền tảng tuyển dụng công nghệ uy tín #1</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Khám phá cơ hội nghề nghiệp <br className="hidden sm:inline" />
            <span className="text-blue-300">đúng với năng lực</span> của bạn
          </h1>
          <p className="max-w-2xl mx-auto text-blue-100 text-sm sm:text-base font-normal">
            Hàng ngàn việc làm chất lượng cao từ hơn 500+ doanh nghiệp hàng đầu đang chờ đón bạn.
          </p>

          {/* Form Tìm kiếm */}
          <form
            onSubmit={handleSearch}
            className="mt-8 max-w-3xl mx-auto bg-white p-2.5 rounded-2xl shadow-2xl flex flex-col sm:flex-row gap-2.5 text-slate-900 text-sm"
          >
            <div className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 border-b sm:border-b-0 sm:border-r border-slate-200">
              <Search className="w-5 h-5 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Vị trí, kỹ năng (Java, React, Spring Boot...)"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full focus:outline-none text-slate-900 bg-transparent"
              />
            </div>

            <div className="sm:w-1/3 flex items-center gap-2.5 px-3.5 py-2.5">
              <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Địa điểm (Đà Nẵng, Hà Nội...)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full focus:outline-none text-slate-900 bg-transparent"
              />
            </div>

            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-xl transition-all shadow-md shrink-0 flex items-center justify-center gap-2"
            >
              <span>Tìm kiếm</span>
            </button>
          </form>

          {/* Gợi ý từ khóa phổ biến */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-blue-200 pt-2">
            <span className="font-semibold text-blue-300">Xu hướng:</span>
            {["Java", "Spring Boot", "React", "Next.js", "Docker", "PostgreSQL", "Remote"].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => router.push(`/jobs?keyword=${encodeURIComponent(tag)}`)}
                className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded-full transition font-medium"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Danh mục việc làm nổi bật */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-2xl font-bold text-slate-900">Danh mục việc làm phổ biến</h2>
          <p className="text-xs text-slate-500 mt-1">Lựa chọn ngành nghề công nghệ bạn quan tâm nhất</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORIES.map((cat) => {
            const IconComponent = cat.icon;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => router.push(`/jobs?keyword=${encodeURIComponent(cat.query)}`)}
                className="bg-white p-6 rounded-2xl border border-slate-200/80 hover:border-blue-400 hover:shadow-md transition text-left group"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <IconComponent className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-800 text-base group-hover:text-blue-600 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1">{cat.count}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Danh sách Việc làm Nổi bật mới nhất */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Việc làm mới đăng tuyển</h2>
            <p className="text-xs text-slate-500 mt-1">Các vị trí hấp dẫn vừa được các công ty đăng tải</p>
          </div>
          <Link
            href="/jobs"
            className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 group"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            <span className="text-sm">Đang tải danh sách việc làm...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.content && data.content.length > 0 ? (
              data.content.map((job) => <JobCard key={job.id} job={job} />)
            ) : (
              <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
                Chưa có tin tuyển dụng nào được đăng.
              </div>
            )}
          </div>
        )}
      </section>

      {/* 4. Thống kê nền tảng */}
      <section className="bg-white border-y border-slate-200/80 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-3xl font-extrabold text-blue-600">500+</p>
            <p className="text-xs font-medium text-slate-500 mt-1">Doanh nghiệp hàng đầu</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-indigo-600">2,500+</p>
            <p className="text-xs font-medium text-slate-500 mt-1">Tin tuyển dụng hoạt động</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-emerald-600">50,000+</p>
            <p className="text-xs font-medium text-slate-500 mt-1">Ứng viên tin dùng</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-amber-600">98%</p>
            <p className="text-xs font-medium text-slate-500 mt-1">Tỷ lệ hài lòng</p>
          </div>
        </div>
      </section>
    </div>
  );
}
