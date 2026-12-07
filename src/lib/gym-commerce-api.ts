import { apiFetch } from "@/lib/api";

export type GymMembershipPlan = {
  id: number;
  code: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  duration_months: number;
  branch_id?: number | null;
  branch_name?: string;
  includes_classes: boolean;
  is_highlighted?: boolean;
  is_active: boolean;
};

export type UserGymMembership = {
  id: number;
  plan_name?: string;
  includes_classes?: boolean;
  branch_id?: number | null;
  start_date: string;
  end_date: string;
  status: string;
  price: number;
  currency: string;
  duration_months: number;
};

export type ClassSession = {
  id: number;
  group_class_id: number;
  class_name?: string;
  category?: string;
  branch_name?: string;
  starts_at: string;
  ends_at: string;
  capacity: number;
  booked_count: number;
};

export type PTPackage = {
  id: number;
  trainer_profile_id: number;
  trainer_name?: string;
  title: string;
  description?: string;
  session_count: number;
  price: number;
  currency: string;
  valid_days: number;
  is_public: boolean;
  is_active: boolean;
};

export type UserPTPackage = {
  id: number;
  user_id?: number;
  student_name?: string;
  student_email?: string;
  pt_package_id?: number;
  package_title?: string;
  trainer_name?: string;
  trainer_profile_id?: number;
  session_total: number;
  session_used: number;
  session_left: number;
  status: string;
  expires_at: string;
  starts_at?: string;
  price: number;
  currency: string;
  unread_count?: number;
  last_message?: string;
  last_message_at?: string;
  pending_offers?: number;
};

export type PTSessionLog = {
  id: number;
  user_pt_package_id: number;
  session_index: number;
  taught_at: string;
  note?: string;
  proof_image_url: string;
  created_at: string;
};

export type EarningsSummary = {
  total_pt_amount: number;
  currency: string;
  total: number;
  data: {
    id: number;
    gross_amount: number;
    pt_amount: number;
    gym_amount: number;
    pt_percent: number;
    currency: string;
    created_at: string;
    note?: string;
  }[];
};

export async function fetchGymMembershipPlans() {
  return apiFetch<{ total: number; data: GymMembershipPlan[] }>("/gym-membership-plans?limit=50");
}

export async function fetchHighlightedGymMembershipPlans() {
  return apiFetch<{ total: number; data: GymMembershipPlan[] }>(
    "/gym-membership-plans/highlighted?limit=20",
  );
}

export async function checkoutGymMembershipVNPay(planId: number) {
  return apiFetch<{
    id: number;
    checkout_url?: string;
    approve_url?: string;
    session_id?: string;
    provider: string;
  }>("/user/gym-memberships/checkout/vnpay", {
    method: "POST",
    body: JSON.stringify({ plan_id: planId }),
  });
}

export async function checkoutGymMembershipStripe(planId: number) {
  return apiFetch<{
    id: number;
    checkout_url?: string;
    approve_url?: string;
    session_id?: string;
    provider: string;
  }>("/user/gym-memberships/checkout/stripe", {
    method: "POST",
    body: JSON.stringify({ plan_id: planId }),
  });
}

export async function confirmGymMembershipVNPay(params: Record<string, string>) {
  const res = await apiFetch<UserGymMembership & { membership?: UserGymMembership }>(
    "/user/gym-memberships/vnpay/confirm",
    {
      method: "POST",
      body: JSON.stringify({ params }),
    },
  );
  return { membership: res.membership || res };
}

export async function confirmGymMembershipStripe(sessionId: string) {
  const res = await apiFetch<UserGymMembership & { membership?: UserGymMembership }>(
    "/user/gym-memberships/stripe/confirm",
    {
      method: "POST",
      body: JSON.stringify({ session_id: sessionId }),
    },
  );
  return { membership: res.membership || res };
}

export async function fetchMyGymMemberships() {
  const res = await apiFetch<{
    active?: UserGymMembership | null;
    recent?: UserGymMembership[];
    total?: number;
    data?: UserGymMembership[];
  }>("/user/gym-memberships/me");
  if (Array.isArray(res.data)) {
    return { total: res.total ?? res.data.length, data: res.data, active: res.data.find((m) => m.status === "active") };
  }
  const recent = res.recent || [];
  const data = res.active ? [res.active, ...recent.filter((r) => r.id !== res.active?.id)] : recent;
  return { total: data.length, data, active: res.active || null };
}

export async function fetchGymCheckInToken() {
  return apiFetch<{
    token: string;
    expires_in_sec: number;
    membership_id: number;
    plan_name?: string;
    end_date: string;
  }>("/user/gym-memberships/check-in-token");
}

export async function fetchUpcomingClassSessions(params?: { branch_id?: number }) {
  const qs = new URLSearchParams();
  qs.set("limit", "50");
  if (params?.branch_id) qs.set("branch_id", String(params.branch_id));
  return apiFetch<{ total: number; data: ClassSession[] }>(`/class-sessions/upcoming?${qs}`);
}

export async function bookClassSession(sessionId: number) {
  return apiFetch<{ booking: { id: number } }>(`/user/class-sessions/${sessionId}/book`, {
    method: "POST",
  });
}

export async function cancelClassBooking(bookingId: number) {
  await apiFetch(`/user/class-bookings/${bookingId}`, { method: "DELETE" });
}

export async function fetchMyClassBookings() {
  return apiFetch<{ total: number; data: { id: number; class_name?: string; starts_at: string; status: string }[] }>(
    "/user/class-bookings/me",
  );
}

export async function fetchTrainerPTPackages(trainerId: number) {
  return apiFetch<{ total: number; data: PTPackage[] }>(`/trainers/${trainerId}/pt-packages`);
}

export async function fetchMyPTPackagesStudio() {
  return apiFetch<{ total: number; data: PTPackage[] }>("/user/pt-packages");
}

export async function createMyPTPackage(body: {
  title: string;
  description?: string;
  session_count: number;
  price: number;
  currency?: string;
  valid_days?: number;
  is_public?: boolean;
}) {
  const res = await apiFetch<PTPackage & { package?: PTPackage }>("/user/pt-packages", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return { package: res.package || res };
}

export async function updateMyPTPackage(
  id: number,
  body: Partial<{
    title: string;
    description: string;
    session_count: number;
    price: number;
    is_public: boolean;
    is_active: boolean;
  }>,
) {
  const res = await apiFetch<PTPackage & { package?: PTPackage }>(`/user/pt-packages/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return { package: res.package || res };
}

export async function deleteMyPTPackage(id: number) {
  await apiFetch(`/user/pt-packages/${id}`, { method: "DELETE" });
}

export async function checkoutPTPackageVNPay(packageId: number) {
  return apiFetch<{
    id: number;
    checkout_url?: string;
    approve_url?: string;
    session_id?: string;
    provider: string;
  }>("/user/pt-packages/checkout/vnpay", {
    method: "POST",
    body: JSON.stringify({ package_id: packageId }),
  });
}

export async function checkoutPTPackageStripe(packageId: number) {
  return apiFetch<{
    id: number;
    checkout_url?: string;
    approve_url?: string;
    session_id?: string;
    provider: string;
  }>("/user/pt-packages/checkout/stripe", {
    method: "POST",
    body: JSON.stringify({ package_id: packageId }),
  });
}

export async function confirmPTPackageVNPay(params: Record<string, string>) {
  const res = await apiFetch<UserPTPackage & { package?: UserPTPackage }>("/user/pt-packages/vnpay/confirm", {
    method: "POST",
    body: JSON.stringify({ params }),
  });
  return { package: res.package || res };
}

export async function confirmPTPackageStripe(sessionId: string) {
  const res = await apiFetch<UserPTPackage & { package?: UserPTPackage }>("/user/pt-packages/stripe/confirm", {
    method: "POST",
    body: JSON.stringify({ session_id: sessionId }),
  });
  return { package: res.package || res };
}

export async function fetchMyPurchasedPTPackages() {
  return apiFetch<{ total: number; data: UserPTPackage[] }>("/user/pt-packages/mine");
}

export async function fetchSoldPTPackages(params?: { status?: string; page?: number; limit?: number }) {
  const qs = new URLSearchParams();
  qs.set("page", String(params?.page ?? 1));
  qs.set("limit", String(params?.limit ?? 50));
  if (params?.status) qs.set("status", params.status);
  return apiFetch<{ total: number; data: UserPTPackage[] }>(`/user/pt-packages/sold?${qs}`);
}

export async function fetchUserPTPackage(id: number) {
  return apiFetch<UserPTPackage>(`/user/user-pt-packages/${id}`);
}

export async function fetchPTPackageSessions(id: number) {
  return apiFetch<{ total: number; data: PTSessionLog[] }>(`/user/user-pt-packages/${id}/sessions`);
}

export async function logPTPackageSession(
  id: number,
  body: { proof_image_url: string; note?: string; taught_at?: string },
) {
  return apiFetch<PTSessionLog>(`/user/user-pt-packages/${id}/sessions`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export type PTSessionOffer = {
  id: number;
  user_pt_package_id: number;
  trainer_profile_id: number;
  student_user_id: number;
  starts_at: string;
  ends_at?: string;
  note?: string;
  proposed_by_user_id: number;
  status: string;
  accepted_by_user_id?: number;
  accepted_at?: string;
  completed_at?: string;
  proof_image_url?: string;
  session_index?: number;
  completed_by_user_id?: number;
  confirmed_by_user_id?: number;
  confirmed_at?: string;
  proof_submitted_at?: string;
  booked_via_slot?: boolean;
  student_name?: string;
  student_email?: string;
  created_at: string;
};

export type PTChatMessage = {
  id: number;
  user_pt_package_id: number;
  sender_user_id: number;
  sender_name?: string;
  sender_avatar_url?: string;
  body: string;
  message_type?: string;
  session_offer_id?: number;
  session_offer?: PTSessionOffer;
  shared_content_type?: "workout" | "routine" | "meal_plan";
  shared_content_id?: number;
  created_at: string;
};

export async function fetchPTPackageMessages(id: number, params?: { after_id?: number; limit?: number }) {
  const qs = new URLSearchParams();
  qs.set("limit", String(params?.limit ?? 100));
  if (params?.after_id) qs.set("after_id", String(params.after_id));
  return apiFetch<{
    total: number;
    data: PTChatMessage[];
    can_send: boolean;
    user_pt_package_id: number;
  }>(`/user/user-pt-packages/${id}/messages?${qs}`);
}

export async function sendPTPackageMessage(id: number, body: string) {
  return apiFetch<PTChatMessage>(`/user/user-pt-packages/${id}/messages`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
}

export async function fetchPTSessionOffers(packageId: number) {
  return apiFetch<{ total: number; data: PTSessionOffer[] }>(
    `/user/user-pt-packages/${packageId}/session-offers`,
  );
}

export async function createPTSessionOffer(packageId: number, body: { starts_at: string; note?: string }) {
  return apiFetch<PTSessionOffer>(`/user/user-pt-packages/${packageId}/session-offers`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function logSessionDirect(
  packageId: number,
  body: { taught_at?: string; proof_image_url: string; note?: string },
) {
  return apiFetch<PTSessionOffer>(`/user/user-pt-packages/${packageId}/session-offers/log-direct`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function acceptPTSessionOffer(packageId: number, offerId: number) {
  return apiFetch<PTSessionOffer>(`/user/user-pt-packages/${packageId}/session-offers/${offerId}/accept`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function declinePTSessionOffer(packageId: number, offerId: number) {
  return apiFetch<PTSessionOffer>(`/user/user-pt-packages/${packageId}/session-offers/${offerId}/decline`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function cancelPTSessionOffer(packageId: number, offerId: number) {
  return apiFetch<PTSessionOffer>(`/user/user-pt-packages/${packageId}/session-offers/${offerId}/cancel`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function reschedulePTSessionOffer(packageId: number, offerId: number, startsAt: string) {
  return apiFetch<PTSessionOffer>(`/user/user-pt-packages/${packageId}/session-offers/${offerId}/reschedule`, {
    method: "POST",
    body: JSON.stringify({ starts_at: startsAt }),
  });
}

export async function completePTSessionOffer(
  packageId: number,
  offerId: number,
  body: { proof_image_url: string; note?: string },
) {
  return apiFetch<PTSessionOffer>(`/user/user-pt-packages/${packageId}/session-offers/${offerId}/complete`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function confirmPTSessionOffer(packageId: number, offerId: number) {
  return apiFetch<PTSessionOffer>(`/user/user-pt-packages/${packageId}/session-offers/${offerId}/confirm`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function rejectPTSessionOfferProof(packageId: number, offerId: number) {
  return apiFetch<PTSessionOffer>(`/user/user-pt-packages/${packageId}/session-offers/${offerId}/reject-proof`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function markPTSessionNoShow(packageId: number, offerId: number) {
  return apiFetch<PTSessionOffer>(`/user/user-pt-packages/${packageId}/session-offers/${offerId}/no-show`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function fetchMyPTEarnings() {
  return apiFetch<EarningsSummary>("/user/pt-earnings/me");
}

export type TodayPackageItem = {
  id: number;
  student_name: string;
  student_email: string;
  package_title: string;
  price: number;
  currency: string;
  created_at: string;
};

export type MyTodayActivity = {
  date: string;
  today_revenue: number;
  today_pt_earnings: number;
  today_new_students: number;
  today_packages: TodayPackageItem[];
  currency: string;
  unseen_count: number;
  unseen_packages: TodayPackageItem[];
};

export async function fetchMyTodayActivity() {
  return apiFetch<MyTodayActivity>("/user/pt-earnings/today");
}

export async function markStudentsSeen() {
  return apiFetch<{ status: string }>("/user/pt-earnings/mark-seen", { method: "POST" });
}

export type PTBookingSettings = {
  trainer_profile_id: number;
  session_duration_min: number;
  accepting_new_clients: boolean;
  booking_paused: boolean;
  max_active_clients: number;
  active_clients: number;
};

export type TrainerBookingStatus = {
  trainer_profile_id: number;
  accepting_new_clients: boolean;
  booking_paused: boolean;
  max_active_clients: number;
  active_clients: number;
  is_full: boolean;
};

export async function fetchTrainerBookingStatus(trainerId: number) {
  return apiFetch<TrainerBookingStatus>(`/trainers/${trainerId}/booking-status`);
}

export type PTWorkingHours = {
  weekday: number;
  start_minute: number;
  end_minute: number;
  is_active: boolean;
};

export type AvailableSlot = {
  starts_at: string;
  ends_at: string;
};

export type BlockedSlot = {
  id: number;
  trainer_profile_id: number;
  starts_at: string;
  ends_at: string;
  reason?: string;
};

export async function fetchMyBookingSettings() {
  return apiFetch<PTBookingSettings>("/user/pt-booking/settings");
}

export async function updateMyBookingSettings(body: Partial<PTBookingSettings>) {
  return apiFetch<PTBookingSettings>("/user/pt-booking/settings", {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export async function fetchMyWorkingHours() {
  return apiFetch<{ total: number; data: PTWorkingHours[] }>("/user/pt-booking/working-hours");
}

export async function setMyWorkingHours(hours: PTWorkingHours[]) {
  return apiFetch<{ total: number; data: PTWorkingHours[] }>("/user/pt-booking/working-hours", {
    method: "PUT",
    body: JSON.stringify({ hours }),
  });
}

export async function fetchMyBlockedSlots(from: string, to: string) {
  const qs = new URLSearchParams({ from, to });
  return apiFetch<{ total: number; data: BlockedSlot[] }>(`/user/pt-booking/blocked-slots?${qs}`);
}

export async function blockMySlot(body: { starts_at: string; ends_at: string; reason?: string }) {
  return apiFetch<BlockedSlot>("/user/pt-booking/blocked-slots", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function unblockMySlot(id: number) {
  await apiFetch(`/user/pt-booking/blocked-slots/${id}`, { method: "DELETE" });
}

export async function fetchAvailableSlots(trainerId: number, from: string, to: string) {
  const qs = new URLSearchParams({ from, to });
  return apiFetch<{ total: number; data: AvailableSlot[] }>(`/trainers/${trainerId}/available-slots?${qs}`);
}

export async function bookPTSlot(body: {
  user_pt_package_id: number;
  starts_at: string;
  note?: string;
  source_content_type?: string;
  source_content_id?: number;
  source_title?: string;
}) {
  return apiFetch<PTSessionOffer>("/user/pt-booking/book-slot", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export type PTRecurringBooking = {
  id: number;
  user_pt_package_id: number;
  trainer_profile_id: number;
  student_user_id: number;
  student_name?: string;
  student_email?: string;
  package_title?: string;
  weekday: number;
  start_minute: number;
  end_minute: number;
  status: "active" | "paused" | "canceled";
  occurrences_queued?: number;
  created_at: string;
  last_generated_for?: string;
};

export async function createRecurringBooking(body: {
  user_pt_package_id: number;
  weekday: number;
  start_minute: number;
}) {
  return apiFetch<PTRecurringBooking>("/user/pt-booking/recurring", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function fetchMyRecurringBookings(role?: "student" | "trainer") {
  const qs = role ? `?role=${role}` : "";
  return apiFetch<{ total: number; data: PTRecurringBooking[] }>(`/user/pt-booking/recurring${qs}`);
}

export async function cancelRecurringBooking(id: number) {
  return apiFetch<{ status: string }>(`/user/pt-booking/recurring/${id}/cancel`, { method: "POST" });
}

export async function touchPTFunnel(body: {
  trainer_profile_id: number;
  event: "content_view" | "profile_visit" | "booking" | "like";
  content_type?: string;
  content_id?: number;
  title?: string;
}) {
  return apiFetch<{ status: string }>("/user/pt-funnel/touch", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function createPTReview(body: {
  session_offer_id: number;
  user_pt_package_id: number;
  rating: number;
  comment?: string;
}) {
  return apiFetch<{ id: number; rating: number }>("/user/pt-reviews", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function fetchTrainerReviews(trainerId: number) {
  return apiFetch<{ total: number; data: { id: number; rating: number; comment?: string; created_at: string }[] }>(
    `/trainers/${trainerId}/reviews?limit=20`,
  );
}

// ————— Lịch của tôi (calendar) —————

export type CalendarDaySlot = {
  hour: number;
  minute: number;
  status: "available" | "booked" | "blocked" | "empty";
  offer?: PTSessionOffer;
  label?: string;
};

export type CalendarDay = {
  date: string;
  slots: CalendarDaySlot[];
};

export type TrainerCalendar = {
  trainer_profile_id: number;
  from: string;
  to: string;
  days: CalendarDay[];
};

export async function fetchMyTrainerCalendar(from: string, to: string) {
  const qs = new URLSearchParams({ from, to });
  return apiFetch<TrainerCalendar>(`/user/pt-booking/calendar?${qs}`);
}

// ————— Phễu nội dung (content funnel) —————

export type ContentFunnelItem = {
  content_type: string;
  content_id: number;
  title: string;
  views: number;
  likes: number;
  saves: number;
  profile_visits: number;
  bookings_generated: number;
};

export type ContentFunnel = {
  trainer_profile_id: number;
  display_name: string;
  articles: number;
  workouts: number;
  routines: number;
  meal_plans: number;
  total_views: number;
  total_likes: number;
  total_saves: number;
  profile_visits: number;
  bookings_from_content: number;
  items: ContentFunnelItem[];
};

export async function fetchMyContentFunnel() {
  return apiFetch<ContentFunnel>("/user/pt-content-funnel");
}
