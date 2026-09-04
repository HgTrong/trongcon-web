import { apiFetch } from "@/lib/api";

export type ShareContentType = "workout" | "routine" | "meal_plan";

export type ShareRecipient = {
  recipient_user_id: number;
  name: string;
  email: string;
  shared_at: string;
};

export type ShareableStudent = {
  user_id: number;
  name: string;
  email: string;
};

export type SharedItem = {
  share_id: number;
  content_type: ShareContentType;
  content_id: number;
  title: string;
  image_url?: string;
  shared_by_name: string;
  shared_at: string;
};

export async function shareContent(contentType: ShareContentType, contentId: number, recipientUserId: number) {
  return apiFetch<{ status: string }>("/user/content-shares", {
    method: "POST",
    body: JSON.stringify({
      content_type: contentType,
      content_id: contentId,
      recipient_user_id: recipientUserId,
    }),
  });
}

export async function unshareContent(contentType: ShareContentType, contentId: number, recipientUserId: number) {
  return apiFetch<{ status: string }>(
    `/user/content-shares/${contentType}/${contentId}/${recipientUserId}`,
    { method: "DELETE" },
  );
}

export async function listShareRecipients(contentType: ShareContentType, contentId: number) {
  return apiFetch<{ data: ShareRecipient[] }>(
    `/user/content-shares?content_type=${contentType}&content_id=${contentId}`,
  );
}

export async function listShareableStudents() {
  return apiFetch<{ data: ShareableStudent[] }>("/user/content-shares/students");
}

export async function listSharedWithMe(contentType?: ShareContentType) {
  const qs = contentType ? `?content_type=${contentType}` : "";
  return apiFetch<{ data: SharedItem[] }>(`/user/content-shares/mine${qs}`);
}
