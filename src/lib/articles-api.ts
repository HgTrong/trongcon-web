import { apiFetch } from "@/lib/api";
import type { Author } from "@/lib/catalog-types";

export type ArticleListItem = {
  id: number;
  title: string;
  subtitle: string;
  slug: string;
  thumbnail: string;
  video: string;
  user_id: number;
  user_email?: string;
  author_name?: string;
  author_profile_picture?: string;
  author?: Author | null;
  category_id: number;
  category_name?: string;
  featured: boolean;
  views?: number;
  created_at: string;
  updated_at: string;
};

export type ArticleDetail = ArticleListItem & {
  content: string;
};

export type ArticleCategory = {
  id: number;
  name: string;
  icon?: string;
  image?: string;
  status: string;
  type: string;
};

type Paginated<T> = {
  total: number;
  data: T[];
};

export type ArticleListParams = {
  page?: number;
  limit?: number;
  category_id?: number;
  featured?: boolean;
  q?: string;
  order_by?: string;
  order_dir?: "ASC" | "DESC";
};

export async function fetchArticles(params: ArticleListParams = {}, signal?: AbortSignal) {
  const qs = new URLSearchParams();
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.category_id) qs.set("category_id", String(params.category_id));
  if (params.featured !== undefined) qs.set("featured", String(params.featured));
  if (params.q) qs.set("q", params.q);
  if (params.order_by) qs.set("order_by", params.order_by);
  if (params.order_dir) qs.set("order_dir", params.order_dir);
  const query = qs.toString();
  return apiFetch<Paginated<ArticleListItem>>(`/articles${query ? `?${query}` : ""}`, { signal });
}

export async function fetchArticleBySlug(slug: string) {
  const res = await apiFetch<{ article: ArticleDetail }>(`/articles/${encodeURIComponent(slug)}`);
  return res.article;
}

export async function fetchArticleCategories() {
  const res = await apiFetch<Paginated<ArticleCategory>>(
    "/categories?type=article&limit=100&order_by=name&order_dir=ASC",
  );
  return res.data;
}
