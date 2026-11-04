"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { CompanyResponse, CompanyRequest } from "@/types/company";
import { FileUploadResponse } from "@/types/candidate";
import { toast } from "sonner";
import { 
  Building2, 
  Globe, 
  MapPin, 
  FileText, 
  Upload, 
  Loader2, 
  Image as ImageIcon 
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function RecruiterCompanyPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [website, setWebsite] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // 1. Fetch thông tin công ty
  const { data: company, isLoading } = useQuery<CompanyResponse>({
    queryKey: ["recruiter-company"],
    queryFn: async () => {
      try {
        const res = await api.get<CompanyResponse>("/recruiter/company");
        return res.data;
      } catch {
        return null as unknown as CompanyResponse;
      }
    },
    enabled: !!user,
    retry: false,
  });

  useEffect(() => {
    if (company) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setName(company.name || "");
      setLogoUrl(company.logoUrl || "");
      setWebsite(company.website || "");
      setLocation(company.location || "");
      setDescription(company.description || "");
    }
  }, [company]);

  // 2. Upload Logo lên Storage
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng tải lên tệp định dạng hình ảnh (PNG, JPG, WEBP)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Kích thước ảnh tối đa là 5MB");
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await api.post<FileUploadResponse>("/storage/upload?folder=logos", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setLogoUrl(res.data.fileUrl);
      toast.success("Tải logo thành công!");
    } catch {
      toast.error("Không thể tải logo lên máy chủ. Vui lòng thử lại!");
    } finally {
      setIsUploading(false);
    }
  };

  // 3. Mutation cập nhật công ty
  const updateCompanyMutation = useMutation({
    mutationFn: async (payload: CompanyRequest) => {
      const res = await api.post<CompanyResponse>("/recruiter/company", payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Lưu hồ sơ công ty thành công!");
      queryClient.invalidateQueries({ queryKey: ["recruiter-company"] });
    },
    onError: () => {
      toast.error("Không thể lưu thông tin công ty. Vui lòng kiểm tra lại!");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Tên công ty không được để trống");
      return;
    }
    updateCompanyMutation.mutate({
      name,
      logoUrl,
      website,
      location,
      description,
    });
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600 mb-4">Vui lòng đăng nhập với vai trò Nhà tuyển dụng.</p>
        <Link href="/login" className="inline-block px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium">
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
          <Building2 className="w-7 h-7 text-blue-600" />
          Hồ sơ Doanh nghiệp
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Thiết lập thương hiệu tuyển dụng của bạn để thu hút các ứng viên tiềm năng nhất.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
          {/* Logo Upload Section */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Logo công ty</label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleLogoUpload}
              accept="image/*"
              className="hidden"
            />
            <div className="flex items-center gap-5">
              <div className="relative w-24 h-24 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden bg-slate-50">
                {isUploading ? (
                  <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                ) : logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt="Company Logo"
                    fill
                    className="object-contain p-2"
                    unoptimized
                  />
                ) : (
                  <ImageIcon className="w-8 h-8 text-slate-300" />
                )}
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5"
                >
                  <Upload className="w-4 h-4" />
                  {logoUrl ? "Thay đổi Logo" : "Tải lên Logo"}
                </button>
                <p className="text-xs text-slate-400 mt-1.5">PNG, JPG, WEBP tối đa 5MB</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Tên công ty / Doanh nghiệp <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ví dụ: Công ty Cổ phần Công nghệ ABC"
                className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Trang web (Website)</label>
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://abc-tech.vn"
                  className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Địa điểm trụ sở chính</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Hà Nội, TP. Hồ Chí Minh..."
                  className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Giới thiệu về công ty & Môi trường làm việc
              </label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Giới thiệu quy mô, sứ mệnh, phúc lợi nhân viên, môi trường văn hóa doanh nghiệp..."
                className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={updateCompanyMutation.isPending}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl shadow-xs transition-colors flex items-center gap-2 disabled:opacity-70"
          >
            {updateCompanyMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            Lưu hồ sơ công ty
          </button>
        </div>
      </form>
    </div>
  );
}