"use client";

import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/context/ToastProvider";
import {
  createMyPTPackage,
  deleteMyPTPackage,
  fetchMyPTEarnings,
  fetchMyPTPackagesStudio,
  updateMyPTPackage,
  type EarningsSummary,
  type PTPackage,
} from "@/lib/gym-commerce-api";
import { EmptyNote, LoadingRows, Section, StudioRow } from "@/components/pt/studio-ui";

const DEFAULT_FORM = { title: "", description: "", sessions: 8, price: 1_500_000, validDays: 90 };

const inputCls =
  "mt-1 block w-full rounded border border-white/10 light:border-black/10 bg-black/40 light:bg-black/5 px-2 py-1.5 text-sm text-white light:text-zinc-900";

export default function PTPackagesTab() {
  const toast = useToast();
  const [packages, setPackages] = useState<PTPackage[]>([]);
  const [earnings, setEarnings] = useState<EarningsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([
      fetchMyPTPackagesStudio().catch(() => ({ data: [] as PTPackage[] })),
      fetchMyPTEarnings().catch(() => null),
    ])
      .then(([p, e]) => {
        setPackages(p.data || []);
        setEarnings(e);
      })
      .finally(() => setLoading(false));
  }, []);

  const resetForm = useCallback(() => {
    setEditingId(null);
    setForm(DEFAULT_FORM);
  }, []);

  const startEdit = useCallback((p: PTPackage) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      description: p.description ?? "",
      sessions: p.session_count,
      price: p.price,
      validDays: p.valid_days,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const save = useCallback(async () => {
    if (!form.title.trim()) {
      toast.error("Nhập tên gói");
      return;
    }
    setBusyId("form");
    try {
      if (editingId) {
        const updated = await updateMyPTPackage(editingId, {
          title: form.title.trim(),
          description: form.description.trim(),
          session_count: form.sessions,
          price: form.price,
        });
        setPackages((prev) => prev.map((x) => (x.id === editingId ? { ...x, ...updated.package } : x)));
        toast.success("Đã lưu gói tập");
      } else {
        const res = await createMyPTPackage({
          title: form.title.trim(),
          description: form.description.trim() || undefined,
          session_count: form.sessions,
          price: form.price,
          currency: "VND",
          valid_days: form.validDays,
          is_public: true,
        });
        setPackages((prev) => [res.package, ...prev]);
        toast.success("Đã tạo gói tập mới");
      }
      resetForm();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không lưu được gói");
    } finally {
      setBusyId(null);
    }
  }, [form, editingId, resetForm, toast]);

  const togglePublic = useCallback(
    async (p: PTPackage, next: boolean) => {
      setBusyId(`p-${p.id}`);
      try {
        const updated = await updateMyPTPackage(p.id, { is_public: next });
        setPackages((prev) => prev.map((x) => (x.id === p.id ? updated.package : x)));
        toast.success(next ? "Gói đã hiển thị trên hồ sơ của bạn" : "Đã ẩn gói");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Không cập nhật được gói");
      } finally {
        setBusyId(null);
      }
    },
    [toast],
  );

  const remove = useCallback(
    async (p: PTPackage) => {
      if (!window.confirm(`Xóa “${p.title}”?`)) return;
      setBusyId(`p-${p.id}`);
      try {
        await deleteMyPTPackage(p.id);
        setPackages((prev) => prev.filter((x) => x.id !== p.id));
        if (editingId === p.id) resetForm();
        toast.success("Đã xóa gói");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Không xóa được gói");
      } finally {
        setBusyId(null);
      }
    },
    [editingId, resetForm, toast],
  );

  if (loading) return <LoadingRows count={4} />;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div>
        <Section title="Gói tập 1-1" subtitle="Học viên mua gói trên hồ sơ HLV của bạn rồi tự đặt lịch trống">
          <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-4">
            <p className="text-sm font-semibold text-white light:text-zinc-900">
              {editingId ? "Sửa gói" : "Tạo gói mới"}
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="text-xs text-zinc-500 sm:col-span-2">
                Tên gói
                <input
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className={inputCls}
                  placeholder="8 buổi sức mạnh"
                />
              </label>
              <label className="text-xs text-zinc-500 sm:col-span-2">
                Mô tả (tuỳ chọn)
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={2}
                  className={inputCls}
                  placeholder="Gói phù hợp với ai, bao gồm những gì…"
                />
              </label>
              <label className="text-xs text-zinc-500">
                Số buổi
                <input
                  type="number"
                  min={1}
                  value={form.sessions}
                  onChange={(e) => setForm((f) => ({ ...f, sessions: Number(e.target.value) || 1 }))}
                  className={inputCls}
                />
              </label>
              <label className="text-xs text-zinc-500">
                Giá (VND)
                <input
                  type="number"
                  min={0}
                  step={50000}
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) || 0 }))}
                  className={inputCls}
                />
              </label>
              {!editingId ? (
                <label className="text-xs text-zinc-500">
                  Hạn dùng (ngày)
                  <input
                    type="number"
                    min={1}
                    value={form.validDays}
                    onChange={(e) => setForm((f) => ({ ...f, validDays: Number(e.target.value) || 1 }))}
                    className={inputCls}
                  />
                </label>
              ) : null}
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                disabled={busyId === "form"}
                onClick={() => void save()}
                className="rounded-md bg-[#da1f27] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                {busyId === "form" ? "…" : editingId ? "Lưu thay đổi" : "Thêm gói"}
              </button>
              {editingId ? (
                <button
                  type="button"
                  disabled={busyId === "form"}
                  onClick={resetForm}
                  className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-xs font-semibold text-zinc-400 light:text-zinc-600 hover:text-white light:hover:text-zinc-900 disabled:opacity-50"
                >
                  Hủy
                </button>
              ) : null}
            </div>
          </div>

          {packages.length === 0 ? (
            <EmptyNote>Chưa có gói. Tạo gói để học viên mua buổi tập 1-1 với bạn.</EmptyNote>
          ) : (
            packages.map((p) => (
              <StudioRow
                key={p.id}
                title={p.title}
                meta={`${p.session_count} buổi · ${Number(p.price || 0).toLocaleString("vi-VN")} ₫ · hạn ${p.valid_days} ngày`}
                published={Boolean(p.is_public)}
                busy={busyId === `p-${p.id}`}
                onToggle={(next) => void togglePublic(p, next)}
                onEdit={() => startEdit(p)}
                onDelete={() => void remove(p)}
              />
            ))
          )}
        </Section>
      </div>

      <aside>
        <Section title="Thu nhập" subtitle="Từ các gói tập học viên đã mua">
          <div className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white px-5 py-4">
            <p className="text-sm text-zinc-400 light:text-zinc-600">Tổng đã ghi nhận</p>
            <p className="mt-1 font-display text-3xl text-white light:text-zinc-900">
              {(earnings?.total_pt_amount ?? 0).toLocaleString("vi-VN")}{" "}
              <span className="text-sm text-zinc-500">{earnings?.currency || "VND"}</span>
            </p>
            {(earnings?.data?.length ?? 0) > 0 ? (
              <ul className="mt-4 space-y-2 border-t border-white/8 light:border-black/10 pt-3">
                {earnings!.data.slice(0, 10).map((row) => (
                  <li key={row.id} className="flex justify-between gap-3 text-xs text-zinc-500">
                    <span>{new Date(row.created_at).toLocaleDateString("vi-VN")}</span>
                    <span className="text-zinc-300 light:text-zinc-600">+{row.pt_amount.toLocaleString("vi-VN")}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-zinc-600 light:text-zinc-500">Chưa có doanh số.</p>
            )}
          </div>
        </Section>
      </aside>
    </div>
  );
}
