export const siteConfig = {
  name: "TrongCon",
  tagline: "Tập khỏe. Tập thông minh.",
  description:
    "Công cụ tập luyện số và huấn luyện 1-1 cùng HLV — bản đồ cơ, thư viện bài tập, giáo án, thực đơn và máy tính dinh dưỡng.",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1",
  contact: {
    phone: "+84 912 345 678",
    email: "hello@trongcon.vn",
  },
} as const;

export type NavItem = {
  label: string;
  href: string;
  description?: string;
  membersOnly?: boolean;
  membershipTier?: boolean;
};

export type NavLink = {
  label: string;
  href: string;
  description?: string;
  /** Only active on an exact path match (for section roots like /pt). */
  exact?: boolean;
};

export type NavGroup = {
  label: string;
  matchPrefixes: string[];
  items: NavLink[];
};

export type MemberTopNavEntry =
  | ({ type: "link" } & NavLink)
  | ({ type: "group" } & NavGroup);

const trainingLibrary: NavLink[] = [
  { label: "Bản đồ cơ", href: "/body-map", description: "Chọn nhóm cơ → bài tập" },
  { label: "Bài tập", href: "/exercises", description: "Thư viện form & video" },
  { label: "Giáo án", href: "/routines", description: "Chương trình nhiều ngày" },
  { label: "Buổi tập", href: "/workouts", description: "Session mẫu theo mục tiêu" },
];

const nutritionLibrary: NavLink[] = [
  { label: "Thực đơn mẫu", href: "/meal-plans", description: "Menu cả ngày tham khảo" },
  { label: "Tra thực phẩm", href: "/foods", description: "Macro theo khẩu phần" },
  { label: "Máy tính", href: "/tools", description: "TDEE · macro · 1RM" },
];

/** Guest navigation — the site is the digital toolkit itself. */
export const guestTopNav: MemberTopNavEntry[] = [
  { type: "link", label: "Công cụ số", href: "/", exact: true },
  {
    type: "group",
    label: "Tập luyện",
    matchPrefixes: ["/body-map", "/exercises", "/routines", "/workouts"],
    items: trainingLibrary,
  },
  {
    type: "group",
    label: "Dinh dưỡng",
    matchPrefixes: ["/meal-plans", "/foods", "/tools"],
    items: nutritionLibrary,
  },
  { type: "link", label: "Bài viết", href: "/articles" },
  { type: "link", label: "Huấn luyện viên", href: "/trainers" },
];

/** Student navigation — digital tools first, then the coach they train with. */
export const memberTopNav: MemberTopNavEntry[] = [
  { type: "link", label: "Tổng quan", href: "/member", description: "Công cụ & tiến độ của bạn" },
  {
    type: "group",
    label: "Tập luyện",
    matchPrefixes: ["/body-map", "/exercises", "/routines", "/workouts", "/train", "/articles"],
    items: [
      ...trainingLibrary,
      { label: "Buổi tập của tôi", href: "/train/workouts", description: "Mẫu & freestyle" },
      { label: "Giáo án của tôi", href: "/train/routines", description: "Xây & áp dụng N tuần" },
      { label: "Tuần này", href: "/train/this-week", description: "Log ngày được kê" },
      { label: "Lịch sử nâng", href: "/train/history", description: "Buổi cũ & overload" },
      { label: "Bài viết", href: "/articles", description: "Mẹo & hướng dẫn" },
    ],
  },
  {
    type: "group",
    label: "Dinh dưỡng",
    matchPrefixes: ["/foods", "/food-log", "/tools", "/meal-plans", "/coach/meal-plans"],
    items: [
      ...nutritionLibrary,
      { label: "Thực đơn của tôi", href: "/coach/meal-plans", description: "Menu AI / cá nhân" },
      { label: "Nhật ký ăn", href: "/food-log", description: "Ghi bữa & theo mục tiêu" },
    ],
  },
  {
    type: "group",
    label: "HLV của tôi",
    matchPrefixes: ["/packages", "/shared-with-me", "/trainers"],
    items: [
      { label: "Gói PT của tôi", href: "/packages", description: "Chat, đặt lịch, buổi đã tập" },
      { label: "PT gửi cho bạn", href: "/shared-with-me", description: "Giáo án, buổi tập, thực đơn riêng" },
      { label: "Tìm HLV", href: "/trainers", description: "Hồ sơ & gói tập 1-1" },
    ],
  },
  { type: "link", label: "Trợ lý AI", href: "/coach", exact: true, description: "Thực đơn, giáo án & chat AI" },
];

/** PT navigation — manage own content and own students, nothing gym-related. */
export const ptTopNav: MemberTopNavEntry[] = [
  { type: "link", label: "Tổng quan", href: "/pt", exact: true, description: "Việc cần làm hôm nay" },
  {
    type: "group",
    label: "Nội dung",
    matchPrefixes: ["/pt/content", "/train/workouts", "/train/routines", "/coach"],
    items: [
      { label: "Quản lý nội dung", href: "/pt/content", description: "Đăng, ẩn, gửi riêng, lượt xem" },
      { label: "Buổi tập mới", href: "/train/workouts/new", description: "Soạn một session" },
      { label: "Giáo án mới", href: "/train/routines/new", description: "Kế hoạch nhiều ngày" },
      { label: "Thực đơn mới", href: "/coach/meal-plans/new", description: "Menu dinh dưỡng" },
      { label: "Trợ lý AI", href: "/coach", description: "Gợi ý nhanh rồi chỉnh & đăng" },
    ],
  },
  { type: "link", label: "Học viên", href: "/pt/students", description: "Chat, buổi tập, tiến độ" },
  { type: "link", label: "Lịch dạy", href: "/pt/schedule", description: "Giờ nhận khách & slot" },
  { type: "link", label: "Gói tập", href: "/pt/packages", description: "Gói 1-1 & thu nhập" },
  {
    type: "group",
    label: "Thư viện",
    matchPrefixes: ["/body-map", "/exercises", "/routines", "/workouts", "/meal-plans", "/articles"],
    items: [
      { label: "Bài tập", href: "/exercises", description: "Thư viện tham khảo" },
      { label: "Bản đồ cơ", href: "/body-map", description: "Khám phá nhóm cơ" },
      { label: "Giáo án công khai", href: "/routines", description: "Catalog đang hiển thị" },
      { label: "Buổi tập công khai", href: "/workouts", description: "Catalog đang hiển thị" },
      { label: "Thực đơn", href: "/meal-plans", description: "Menu công khai" },
      { label: "Bài viết", href: "/articles", description: "Hướng dẫn" },
    ],
  },
];

export const footerLinks = {
  tools: [
    { label: "Bản đồ cơ", href: "/body-map" },
    { label: "Thư viện bài tập", href: "/exercises" },
    { label: "Giáo án", href: "/routines" },
    { label: "Buổi tập", href: "/workouts" },
    { label: "Thực đơn mẫu", href: "/meal-plans" },
    { label: "Tra thực phẩm", href: "/foods" },
    { label: "Máy tính TDEE · macro · 1RM", href: "/tools" },
  ],
  coaching: [
    { label: "Huấn luyện viên", href: "/trainers" },
    { label: "Bài viết", href: "/articles" },
    { label: "Premium", href: "/premium" },
    { label: "Tạo tài khoản", href: "/signup" },
    { label: "Đăng nhập", href: "/login" },
  ],
} as const;
