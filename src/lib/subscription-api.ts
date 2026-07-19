import { apiFetch } from "@/lib/api";

export type SubscriptionPlan = {
  id: number;
  code: string;
  plan_name: string;
  title: string;
  description: string[];
  price: number;
  currency: string;
  duration_months: number;
  is_active: boolean;
  sort_order: number;
  kind: string;
};

export type UserSubscription = {
  id: number;
  user_id: number;
  subscription_plan_id: number;
  plan_name?: string;
  start_date: string;
  end_date: string;
  duration_months: number;
  original_price: number;
  final_price: number;
  status: string;
  payment_provider: string;
  currency: string;
};

export async function fetchSubscriptionPlans() {
  return apiFetch<{ total: number; data: SubscriptionPlan[] }>("/subscription-plans?limit=20");
}

export async function checkoutPremiumPayPal(planId: number) {
  return apiFetch<{
    subscription_id: number;
    order_id?: string;
    approve_url?: string;
    provider: string;
  }>("/user/subscriptions/checkout/paypal", {
    method: "POST",
    body: JSON.stringify({ plan_id: planId }),
  });
}

/** @deprecated use checkoutPremiumPayPal */
export async function checkoutPremium(planId: number) {
  return checkoutPremiumPayPal(planId);
}

export async function checkoutPremiumStripe(planId: number) {
  return apiFetch<{
    subscription_id: number;
    session_id?: string;
    checkout_url?: string;
    provider: string;
  }>("/user/subscriptions/checkout/stripe", {
    method: "POST",
    body: JSON.stringify({ plan_id: planId }),
  });
}

export async function capturePremium(token: string, orderId?: string) {
  return apiFetch<{ subscription: UserSubscription }>("/user/subscriptions/capture", {
    method: "POST",
    body: JSON.stringify({ token, order_id: orderId || "" }),
  });
}

export async function confirmStripePremium(sessionId: string) {
  return apiFetch<{ subscription: UserSubscription }>("/user/subscriptions/stripe/confirm", {
    method: "POST",
    body: JSON.stringify({ session_id: sessionId }),
  });
}

export async function fetchMySubscription() {
  return apiFetch<{ active: UserSubscription | null; recent: UserSubscription[] }>(
    "/user/subscriptions/me",
  );
}
