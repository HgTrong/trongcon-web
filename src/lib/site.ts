export const siteConfig = {
  name: "TrongCon",
  tagline: "Tập khỏe. Tập thông minh.",
  description:
    "Trải nghiệm phòng tập hiện đại với công cụ số cho hội viên — hướng dẫn bài tập, giáo án và máy tính dinh dưỡng khi bạn tham gia.",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1",
  contact: {
    phone: "+84 912 345 678",
    email: "hello@trongcon.vn",
    hours: "T2–T6 5:30–21:30 · T7–CN 5:30–20:30",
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
};

export type NavGroup = {
  label: string;
  matchPrefixes: string[];
  items: NavLink[];
};

export type MemberTopNavEntry =
  | ({ type: "link" } & NavLink)
  | ({ type: "group" } & NavGroup);

/** Public marketing navigation (gym website). */
export const mainNav: NavItem[] = [
  { label: "Gói hội viên", href: "/#membership", description: "Bảng giá thẻ sàn" },
  { label: "Tìm phòng tập", href: "/tim-phong-tap", description: "Bản đồ chi nhánh" },
  { label: "Cơ sở vật chất", href: "/co-so-vat-chat", description: "Thiết bị & tiện ích" },
  { label: "Công cụ số", href: "/cong-cu", description: "Bài tập, giáo án, thực đơn, bài viết" },
  { label: "Liên hệ", href: "/#contact", description: "Kết nối với phòng tập" },
];

/** Compact member header — grouped by training vs nutrition flows. */
export const memberTopNav: MemberTopNavEntry[] = [
  { type: "link", label: "Trang chủ", href: "/member", description: "Tổng quan & streak" },
  { type: "link", label: "Trợ lý AI", href: "/coach", description: "Thực đơn, giáo án & chat AI" },
  {
    type: "group",
    label: "Phòng tập",
    matchPrefixes: ["/tim-phong-tap", "/trainers", "/membership", "/classes", "/packages"],
    items: [
      { label: "Tìm phòng tập", href: "/tim-phong-tap", description: "Bản đồ chi nhánh" },
      { label: "HLV", href: "/trainers", description: "Danh sách PT theo CLB" },
      { label: "Thẻ hội viên", href: "/membership", description: "Thẻ sàn & gia hạn" },
      { label: "Lớp nhóm", href: "/classes", description: "Đặt lịch lớp sắp tới" },
      { label: "Gói PT của tôi", href: "/packages", description: "Buổi 1-1 với HLV" },
    ],
  },
  {
    type: "group",
    label: "Tập luyện",
    matchPrefixes: ["/body-map", "/exercises", "/routines", "/workouts", "/train", "/articles"],
    items: [
      { label: "Bản đồ cơ", href: "/body-map", description: "Duyệt theo nhóm cơ" },
      { label: "Bài tập", href: "/exercises", description: "Form, dụng cụ, video" },
      { label: "Giáo án", href: "/routines", description: "Chương trình nhiều ngày" },
      { label: "Buổi tập", href: "/workouts", description: "Session theo mục tiêu" },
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
    matchPrefixes: ["/foods", "/food-log", "/tools", "/meal-plans", "/coach"],
    items: [
      { label: "Tra thực phẩm", href: "/foods", description: "Tìm macro" },
      { label: "Thực đơn mẫu", href: "/meal-plans", description: "Menu tham khảo cả ngày" },
      { label: "Thực đơn của tôi", href: "/coach/meal-plans", description: "Menu AI / cá nhân" },
      { label: "Nhật ký ăn", href: "/food-log", description: "Ghi bữa & theo mục tiêu" },
      { label: "Máy tính", href: "/tools", description: "TDEE, macro, 1RM" },
    ],
  },
  { type: "link", label: "Tiến độ", href: "/my/progress", description: "Streak & thống kê ngày" },
];

/** PT-focused nav — content & catalog, not member streaks / premium upsell. */
export const ptTopNav: MemberTopNavEntry[] = [
  { type: "link", label: "Studio PT", href: "/pt", description: "Đăng nội dung coaching" },
  {
    type: "group",
    label: "Tạo nội dung",
    matchPrefixes: ["/train/workouts", "/train/routines", "/coach"],
    items: [
      { label: "Buổi tập mới", href: "/train/workouts/new", description: "Tạo mẫu session" },
      { label: "Buổi tập của tôi", href: "/train/workouts", description: "Sửa & đăng" },
      { label: "Giáo án mới", href: "/train/routines/new", description: "Kế hoạch nhiều ngày" },
      { label: "Giáo án của tôi", href: "/train/routines", description: "Sửa & đăng giáo án" },
      { label: "Thực đơn", href: "/coach/meal-plans", description: "Menu dinh dưỡng bạn sở hữu" },
      { label: "Trợ lý AI", href: "/coach", description: "Gợi ý rồi đăng" },
    ],
  },
  {
    type: "group",
    label: "Thư viện",
    matchPrefixes: ["/body-map", "/exercises", "/routines", "/workouts", "/meal-plans", "/articles"],
    items: [
      { label: "Bài tập", href: "/exercises", description: "Thư viện tham khảo" },
      { label: "Bản đồ cơ", href: "/body-map", description: "Khám phá nhóm cơ" },
      { label: "Giáo án công khai", href: "/routines", description: "Catalog đang live" },
      { label: "Buổi tập công khai", href: "/workouts", description: "Catalog đang live" },
      { label: "Thực đơn", href: "/meal-plans", description: "Menu công khai" },
      { label: "Bài viết", href: "/articles", description: "Hướng dẫn" },
    ],
  },
  { type: "link", label: "Tìm phòng tập", href: "/tim-phong-tap", description: "Bản đồ chi nhánh" },
  { type: "link", label: "HLV", href: "/trainers", description: "Danh sách PT" },
  { type: "link", label: "Hồ sơ", href: "/profile", description: "Tài khoản & ảnh đại diện" },
];

/** Flat list for footer / sitemap. */
export const memberNav: NavItem[] = memberTopNav.flatMap((entry) =>
  entry.type === "group"
    ? entry.items.map((i) => ({ label: i.label, href: i.href, description: i.description }))
    : [{ label: entry.label, href: entry.href, description: entry.description }],
);

/** Member utilities — available after account signup; some tiers later. */
export const memberUtilities: NavItem[] = [
  {
    label: "Thư viện bài tập",
    href: "/exercises",
    description: "GIF, nhóm cơ, lọc dụng cụ",
  },
  {
    label: "Giáo án tập",
    href: "/routines",
    description: "Routine & buổi tập mẫu",
  },
  {
    label: "Công cụ dinh dưỡng",
    href: "/tools",
    description: "TDEE, macro, 1RM — public",
  },
  {
    label: "Phân tích nâng cao",
    href: "/my/progress",
    description: "Theo dõi tiến độ & insights",
    membershipTier: true,
  },
];

export const footerLinks = {
  gym: [
    { label: "CLB của chúng tôi", href: "/tim-phong-tap" },
    { label: "Cơ sở vật chất", href: "/co-so-vat-chat" },
    { label: "Kiến thức tập luyện", href: "/kien-thuc" },
    { label: "Hỏi đáp", href: "/hoi-dap" },
    { label: "Chuẩn bị lần đầu", href: "/chuan-bi" },
    { label: "Bảng giá", href: "/#membership" },
    { label: "Liên hệ", href: "/#contact" },
  ],
  members: [
    { label: "Tạo tài khoản", href: "/signup" },
    { label: "Đăng nhập", href: "/login" },
    { label: "Công cụ số", href: "/cong-cu" },
    { label: "Thư viện bài tập", href: "/exercises" },
    { label: "Giáo án", href: "/routines" },
    { label: "Buổi tập", href: "/workouts" },
    { label: "Thực đơn mẫu", href: "/meal-plans" },
    { label: "Bài viết", href: "/articles" },
    { label: "Máy tính", href: "/tools" },
  ],
} as const;
