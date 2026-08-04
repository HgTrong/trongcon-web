import { clearStoredAuth, getStoredAuth } from "@/lib/auth-storage";
import { siteConfig } from "@/lib/site";

type ApiErrorBody = {
  error?: string;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Chuẩn hóa thông báo lỗi API (EN → VI) cho UI. */
const ERROR_LABELS: Record<string, string> = {
  // codes
  premium_required: "Tính năng này cần Premium. Nâng cấp để mở khóa.",
  unauthorized: "Vui lòng đăng nhập để tiếp tục.",
  forbidden: "Bạn không có quyền thực hiện thao tác này.",
  not_found: "Không tìm thấy dữ liệu yêu cầu.",

  // auth / user (legacy English from API)
  "email already exists": "Email đã được sử dụng",
  "invalid email or password": "Email hoặc mật khẩu không đúng",
  "admin access requires super role": "Tài khoản không có quyền quản trị",
  "invalid or expired otp": "Mã OTP không hợp lệ hoặc đã hết hạn",
  "invalid or expired reset token": "Phiên đặt lại mật khẩu không hợp lệ hoặc đã hết hạn",
  "smtp is disabled": "Hệ thống gửi email tạm thời không khả dụng",
  "email template not found": "Hệ thống gửi email tạm thời không khả dụng",
  "email template is inactive": "Hệ thống gửi email tạm thời không khả dụng",
  "user not found": "Không tìm thấy người dùng",
  "invalid payload": "Dữ liệu không hợp lệ",
  "wrong password": "Mật khẩu hiện tại không đúng",
  "current password is incorrect": "Mật khẩu hiện tại không đúng",
  "invalid image file": "File ảnh không hợp lệ",
  "request failed": "Yêu cầu thất bại. Vui lòng thử lại",

  // tools
  "invalid activity_level": "Mức vận động không hợp lệ",
  "invalid goal": "Mục tiêu không hợp lệ",
  "invalid preset": "Kiểu macro không hợp lệ",
};

/** Map API error codes / English messages to Vietnamese UI copy. */
export function friendlyApiMessage(err: unknown, fallback = "Có lỗi xảy ra. Vui lòng thử lại"): string {
  if (err instanceof ApiError) {
    const key = err.message.trim().toLowerCase();
    if (ERROR_LABELS[key]) return ERROR_LABELS[key];
    // Avoid dumping snake_case codes as-is
    if (/^[a-z0-9_]+$/.test(err.message) && err.message.includes("_")) {
      return fallback;
    }
    return err.message || fallback;
  }
  if (err instanceof Error && err.message) {
    const key = err.message.trim().toLowerCase();
    if (ERROR_LABELS[key]) return ERROR_LABELS[key];
    return err.message;
  }
  return fallback;
}

export function isPremiumRequiredError(err: unknown): boolean {
  return err instanceof ApiError && err.message === "premium_required";
}

async function parseError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as ApiErrorBody;
    if (body?.error) return body.error;
  } catch {
    // ignore
  }
  if (res.status === 409) return "Dữ liệu đã tồn tại";
  if (res.status === 401) return "Vui lòng đăng nhập lại";
  if (res.status === 403) return "Bạn không có quyền thực hiện thao tác này";
  if (res.status === 404) return "Không tìm thấy dữ liệu yêu cầu";
  return "Yêu cầu thất bại. Vui lòng thử lại";
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const session = getStoredAuth();
  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type") && init?.body) {
    headers.set("Content-Type", "application/json");
  }
  if (session?.token) {
    headers.set("Authorization", `Bearer ${session.token}`);
  }

  const res = await fetch(`${siteConfig.apiUrl}${path}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    if (res.status === 401) {
      clearStoredAuth();
    }
    throw new ApiError(await parseError(res), res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}
