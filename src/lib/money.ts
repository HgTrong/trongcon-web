/** Format money as Vietnamese đồng (VND). */
export function formatVND(value: number | string | null | undefined): string {
  const n = Number(value || 0);
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(n);
}

export const DEFAULT_CURRENCY = "VND";
