"use client";

import { useRef, useEffect, useState } from "react";
import { useToast } from "@/context/ToastProvider";
import { ApiError } from "@/lib/api";
import { fetchMyTrainerProfile, updateMyTrainerProfile } from "@/lib/gym-api";
import { uploadUserFile } from "@/lib/upload-api";

export default function TrainerProfilePanel() {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [title, setTitle] = useState("");
  const [bio, setBio] = useState("");
  const [specialties, setSpecialties] = useState("");
  const [certifications, setCertifications] = useState("");
  const [yearsExperience, setYearsExperience] = useState(0);
  const [isPublic, setIsPublic] = useState(true);
  const [resultImages, setResultImages] = useState<string[]>([]);

  useEffect(() => {
    fetchMyTrainerProfile()
      .then((t) => {
        setDisplayName(t.display_name || "");
        setTitle(t.title || "");
        setBio(t.bio || "");
        setSpecialties(t.specialties || "");
        setCertifications(t.certifications || "");
        setYearsExperience(t.years_experience || 0);
        setIsPublic(Boolean(t.is_public));
        setResultImages(t.result_images || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function onPickResultImage(file: File | null) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadUserFile(file, "common");
      setResultImages((prev) => [...prev, url]);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Tải ảnh lên thất bại");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function removeResultImage(url: string) {
    setResultImages((prev) => prev.filter((u) => u !== url));
  }

  async function save() {
    setSaving(true);
    try {
      await updateMyTrainerProfile({
        display_name: displayName.trim(),
        title: title.trim(),
        bio: bio.trim(),
        specialties: specialties.trim(),
        certifications: certifications.trim(),
        years_experience: yearsExperience,
        is_public: isPublic,
        result_images: resultImages,
      });
      toast.success("Đã lưu hồ sơ công khai");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Lưu hồ sơ thất bại");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-zinc-600 light:text-zinc-500">Đang tải hồ sơ…</p>;
  }

  const inputCls =
    "mt-1 block w-full rounded border border-white/10 light:border-black/10 bg-black/40 light:bg-black/5 px-2 py-1.5 text-sm text-white light:text-zinc-900";

  return (
    <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-zinc-500">
          Tên hiển thị
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={inputCls} placeholder="Tên hiển thị trên hồ sơ" />
        </label>
        <label className="text-xs text-zinc-500">
          Chức danh
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} placeholder="Vd: HLV sức mạnh" />
        </label>
        <label className="text-xs text-zinc-500 sm:col-span-2">
          Giới thiệu bản thân
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            className={inputCls}
            placeholder="Vài dòng giới thiệu để hội viên hiểu về bạn"
          />
        </label>
        <label className="text-xs text-zinc-500">
          Chuyên môn
          <input
            value={specialties}
            onChange={(e) => setSpecialties(e.target.value)}
            className={inputCls}
            placeholder="Vd: Tăng cơ, giảm mỡ, phục hồi chấn thương"
          />
        </label>
        <label className="text-xs text-zinc-500">
          Chứng chỉ
          <input
            value={certifications}
            onChange={(e) => setCertifications(e.target.value)}
            className={inputCls}
            placeholder="Vd: ACE-CPT, Yoga Alliance 200h"
          />
        </label>
        <label className="text-xs text-zinc-500">
          Số năm kinh nghiệm
          <input
            type="number"
            min={0}
            value={yearsExperience}
            onChange={(e) => setYearsExperience(Number(e.target.value) || 0)}
            className={inputCls}
          />
        </label>
        <label className="flex items-center gap-2 self-end text-xs text-zinc-500">
          <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
          Hiển thị hồ sơ công khai cho hội viên
        </label>
      </div>

      <div className="mt-5 border-t border-white/8 light:border-black/10 pt-4">
        <p className="text-xs font-medium text-zinc-400 light:text-zinc-600">Kết quả học viên</p>
        <p className="mt-0.5 text-[11px] text-zinc-500">
          Ảnh thành quả / chuyển đổi vóc dáng của học viên đã theo học bạn — hiển thị công khai trên hồ sơ.
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          {resultImages.map((url) => (
            <div key={url} className="group relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-white/10 light:border-black/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeResultImage(url)}
                className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100"
              >
                Xóa
              </button>
            </div>
          ))}
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="flex h-24 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-white/15 light:border-black/15 text-zinc-500 transition hover:border-[#da1f27]/40 hover:text-zinc-300 disabled:opacity-50"
          >
            <span className="text-lg leading-none">+</span>
            <span className="text-[10px]">{uploading ? "Đang tải…" : "Thêm ảnh"}</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => void onPickResultImage(e.target.files?.[0] ?? null)} />
        </div>
      </div>

      <button
        type="button"
        disabled={saving}
        onClick={() => void save()}
        className="mt-4 rounded-md bg-[#da1f27] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
      >
        {saving ? "Đang lưu…" : "Lưu hồ sơ"}
      </button>
    </div>
  );
}
