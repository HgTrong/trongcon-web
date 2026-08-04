import { apiFetch } from "@/lib/api";

export type FAQ = {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
};

export async function fetchFaqs(limit = 50) {
  return apiFetch<{ total: number; data: FAQ[] }>(`/faqs?limit=${limit}`);
}
