"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { useAuth } from "@/context/AuthContext";
import { SeekerProfile, SeekerProfileRequest, FileUploadResponse } from "@/types/candidate";
import { toast } from "sonner";
import { 
  User, 
  Briefcase, 
  Phone, 
  FileText, 
  Upload, 
  CheckCircle2, 
  X, 
  ExternalLink, 
  Loader2,
  Sparkles 
} from "lucide-react";
import Link from "next/link";

export default function CandidateProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [title, setTitle] = useState("");
  const [bio, setBio] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // 1. Fetch hồ sơ của Candidate
  const { data: profile, isLoading } = useQuery<SeekerProfile>({
    queryKey: ["candidate-profile"],
    queryFn: async () => {
      const res = await api.get("/candidate/profile");
      return res.data;
    },
    enabled: !!user,
  });

  // Đồng bộ dữ liệu khi query trả về
  useEffect(() => {
    if (profile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFullName(profile.fullName || user?.fullName || "");
      setPhone(profile.phone || "");
      setTitle(profile.title || "");
      setBio(profile.bio || "");
      setResumeUrl(profile.resumeUrl || "");
      setSkills(profile.skills || []);
    } else if (user) {
      setFullName(user.fullName || "");
    }
  }, [profile, user]);

  // 2. Xử lý Upload CV lên Supabase qua StorageController
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Vui lòng chỉ tải lên tệp định dạng PDF");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Kích thước file không được vượt quá 10MB");
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await api.post<FileUploadResponse>("/storage/upload?folder=resumes", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResumeUrl(res.data.fileUrl);
      toast.success("Tải CV lên thành công! Nhớ bấm 'Lưu thay đổi' để hoàn tất.");
    } catch {
      toast.error("Lỗi khi tải file lên máy chủ. Vui lòng thử lại!");
    } finally {
      setIsUploading(false);
    }
  };

  // 3. Thêm và Xóa kỹ năng (Skills Tag)
  const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const val = skillInput.trim().replace(/^,|,$/g, "");
      if (val && !skills.includes(val)) {
        setSkills([...skills, val]);
        setSkillInput("");
      }
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  // 4. Mutation cập nhật Profile
  const updateProfileMutation = useMutation({
    mutationFn: async (payload: SeekerProfileRequest) => {
      const res = await api.put<SeekerProfile>("/candidate/profile", payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Cập nhật hồ sơ ứng viên thành công!");
      queryClient.invalidateQueries({ queryKey: ["candidate-profile"] });
    },
    onError: () => {
      toast.error("Không thể lưu hồ sơ. Vui lòng kiểm tra lại thông tin!");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate({
      fullName,
      phone,
      title,
      bio,
      resumeUrl,
      skills,
    });
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600 mb-4">Vui lòng đăng nhập với tài khoản Ứng viên để xem hồ sơ.</p>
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
          <User className="w-7 h-7 text-blue-600" />
          Hồ sơ Ứng viên & CV
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Hoàn thiện thông tin và đính kèm CV để nhà tuyển dụng dễ dàng liên hệ với bạn.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Khối Thông tin cá nhân & Chức danh */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
          <h2 className="text-lg font-semibold text-slate-800 border-b pb-3 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-slate-500" />
            Thông tin chung
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Họ và tên</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ví dụ: Nguyễn Văn A"
                className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Số điện thoại liên hệ
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0912 345 678"
                  className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Chức danh mong muốn / Vị trí hiện tại
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Senior Java Backend Developer / Fullstack Engineer"
                className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Giới thiệu bản thân
              </label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Mô tả ngắn gọn kinh nghiệm làm việc, thế mạnh và định hướng nghề nghiệp của bạn..."
                className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        {/* Khối Kỹ năng chuyên môn */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h2 className="text-lg font-semibold text-slate-800 border-b pb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Kỹ năng chuyên môn
          </h2>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nhập kỹ năng và nhấn <kbd className="px-1.5 py-0.5 bg-slate-100 border rounded text-xs">Enter</kbd>
            </label>
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleAddSkill}
              placeholder="Java, Spring Boot, React, Docker..."
              className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {skills.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-medium"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
            {skills.length === 0 && (
              <p className="text-xs text-slate-400 italic">Chưa có kỹ năng nào được thêm.</p>
            )}
          </div>
        </div>

        {/* Khối Hồ sơ CV đính kèm */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h2 className="text-lg font-semibold text-slate-800 border-b pb-3 flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-600" />
            File CV / Resume (PDF)
          </h2>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".pdf"
            className="hidden"
          />

          <div className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-6 text-center transition-colors">
            {isUploading ? (
              <div className="flex flex-col items-center justify-center py-4">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-2" />
                <p className="text-sm font-medium text-slate-600">Đang tải CV lên máy chủ...</p>
              </div>
            ) : resumeUrl ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-emerald-50/60 border border-emerald-200 p-4 rounded-lg">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                  <div className="text-left">
                    <p className="text-sm font-semibold text-emerald-900">CV hiện tại đã sẵn sàng</p>
                    <p className="text-xs text-emerald-700 break-all">{resumeUrl}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium"
                  >
                    Xem CV <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-medium"
                  >
                    Tải CV khác
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-4">
                <Upload className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-700">Tải lên tệp CV của bạn</p>
                <p className="text-xs text-slate-400 mt-1 mb-4">Hỗ trợ định dạng PDF (Dung lượng tối đa 10MB)</p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-sm font-medium transition-colors"
                >
                  Chọn file từ máy tính
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Nút Submit */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={updateProfileMutation.isPending}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl shadow-xs transition-colors flex items-center gap-2 disabled:opacity-70"
          >
            {updateProfileMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            Lưu thay đổi hồ sơ
          </button>
        </div>
      </form>
    </div>
  );
}