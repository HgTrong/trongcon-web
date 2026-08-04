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
  is_trial?: boolean;
};

export type SubscriptionMe = {
  active: UserSubscription | null;
  recent: UserSubscription[];
  trial_available: boolean;
  trial_days: number;
};

export async function fetchSubscriptionPlans() {
  return apiFetch<{ total: number; data: SubscriptionPlan[] }>("/subscription-plans?limit=20");
}

export async function checkoutPremiumVNPay(planId: number) {
  return apiFetch<{
    subscription_id: number;
    order_id?: string;
    approve_url?: string;
    checkout_url?: string;
    provider: string;
  }>("/user/subscriptions/checkout/vnpay", {
    method: "POST",
    body: JSON.stringify({ plan_id: planId }),
  });
}

/** @deprecated use checkoutPremiumVNPay */
export async function checkoutPremiumPayPal(planId: number) {
  return checkoutPremiumVNPay(planId);
}

/** @deprecated use checkoutPremiumVNPay */
export async function checkoutPremium(planId: number) {
  return checkoutPremiumVNPay(planId);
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

export async function confirmVNPayPremium(params: Record<string, string>) {
  return apiFetch<{ subscription: UserSubscription }>("/user/subscriptions/vnpay/confirm", {
    method: "POST",
    body: JSON.stringify({ params }),
  });
}

/** @deprecated */
export async function capturePremium(_token: string, _orderId?: string) {
  throw new Error("PayPal capture removed — use VNPay return confirm");
}

export async function confirmStripePremium(sessionId: string) {
  return apiFetch<{ subscription: UserSubscription }>("/user/subscriptions/stripe/confirm", {
    method: "POST",
    body: JSON.stringify({ session_id: sessionId }),
  });
}

export async function fetchMySubscription() {
  return apiFetch<SubscriptionMe>("/user/subscriptions/me");
}

export async function startPremiumTrial() {
  return apiFetch<{ subscription: UserSubscription }>("/user/subscriptions/trial", {
    method: "POST",
    body: JSON.stringify({}),
  });
}
