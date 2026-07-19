export const siteConfig = {
  name: "TrongCon",
  tagline: "Train hard. Train smart.",
  description:
    "A modern gym experience with digital member tools — exercise guides, programs, and nutrition calculators when you join.",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1",
  contact: {
    phone: "+84 912 345 678",
    email: "hello@trongcon.vn",
    hours: "Mon–Fri 5:30–21:30 · Sat–Sun 5:30–20:30",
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

/** Compact member header — grouped by training vs nutrition flows. */
export const memberTopNav: MemberTopNavEntry[] = [
  { type: "link", label: "Hub", href: "/member", description: "Dashboard & streaks" },
  { type: "link", label: "Coach", href: "/coach", description: "AI meal plans, routines & chat" },
  {
    type: "group",
    label: "Train",
    matchPrefixes: ["/body-map", "/exercises", "/routines", "/workouts", "/train"],
    items: [
      { label: "Body map", href: "/body-map", description: "Browse by muscle" },
      { label: "Exercises", href: "/exercises", description: "Form, equipment, demos" },
      { label: "Programs", href: "/routines", description: "Public multi-day plans" },
      { label: "Workouts", href: "/workouts", description: "Catalog sessions by goal" },
      { label: "My workouts", href: "/train/workouts", description: "Your templates & freestyle" },
      { label: "My programs", href: "/train/routines", description: "Build & apply N-week plans" },
      { label: "This week", href: "/train/this-week", description: "Log today’s prescribed day" },
      { label: "Lift history", href: "/train/history", description: "Past sessions & overload" },
    ],
  },
  {
    type: "group",
    label: "Nutrition",
    matchPrefixes: ["/foods", "/food-log", "/tools", "/meal-plans", "/coach"],
    items: [
      { label: "Food lookup", href: "/foods", description: "Search macros — no login needed" },
      { label: "Sample day plans", href: "/meal-plans", description: "Full-day reference menus" },
      { label: "My meal plans", href: "/coach/meal-plans", description: "Saved AI / personal menus" },
      { label: "Food diary", href: "/food-log", description: "Log meals & hit targets" },
      { label: "Calculators", href: "/tools", description: "TDEE, macros, one-rep max" },
    ],
  },
  { type: "link", label: "Articles", href: "/articles", description: "Tips & guides" },
  { type: "link", label: "Progress", href: "/my/progress", description: "Streaks & daily stats" },
];

/** Flat list for footer / sitemap. */
export const memberNav: NavItem[] = memberTopNav.flatMap((entry) =>
  entry.type === "group"
    ? entry.items.map((i) => ({ label: i.label, href: i.href, description: i.description }))
    : [{ label: entry.label, href: entry.href, description: entry.description }],
);

/** Public marketing navigation (gym website). */
export const mainNav: NavItem[] = [
  { label: "Clubs", href: "/#clubs", description: "Locations near you" },
  { label: "Coaches", href: "/trainers", description: "Meet our PTs" },
  { label: "Services", href: "/#services", description: "Gym & group classes" },
  { label: "Schedule", href: "/#schedule", description: "Class timetable" },
  { label: "Pricing", href: "/#pricing", description: "Membership plans" },
  { label: "Food lookup", href: "/foods", description: "Search food macros" },
  { label: "Meal plans", href: "/meal-plans", description: "Sample full-day menus" },
  { label: "Contact", href: "/#contact", description: "Get in touch" },
];

/** Member utilities — available after account signup; some tiers later. */
export const memberUtilities = [
  {
    label: "Body map",
    href: "/body-map",
    description: "Interactive muscle explorer",
    icon: "body",
    membersOnly: true,
    membershipTier: false,
  },
  {
    label: "Exercise library",
    href: "/exercises",
    description: "GIFs, muscles, equipment filters",
    icon: "dumbbell",
    membersOnly: true,
    membershipTier: false,
  },
  {
    label: "Articles",
    href: "/articles",
    description: "Training & nutrition guides",
    icon: "chart",
    membersOnly: true,
    membershipTier: false,
  },
  {
    label: "Training programs",
    href: "/routines",
    description: "Multi-day routines to follow",
    icon: "calendar",
    membersOnly: true,
    membershipTier: false,
  },
  {
    label: "Workouts",
    href: "/workouts",
    description: "Browse sessions by goal & level",
    icon: "dumbbell",
    membersOnly: true,
    membershipTier: false,
  },
  {
    label: "Sample day plans",
    href: "/meal-plans",
    description: "Full-day menus for beginners",
    icon: "calendar",
    membersOnly: false,
    membershipTier: false,
  },
  {
    label: "Food macro lookup",
    href: "/foods",
    description: "Search calories & macros — no logging",
    icon: "chart",
    membersOnly: false,
    membershipTier: false,
  },
  {
    label: "Food diary",
    href: "/food-log",
    description: "Log meals & track macros",
    icon: "chart",
    membersOnly: true,
    membershipTier: false,
  },
  {
    label: "Nutrition tools",
    href: "/tools",
    description: "TDEE, macros, one-rep max",
    icon: "chart",
    membersOnly: true,
    membershipTier: false,
  },
  {
    label: "My progress",
    href: "/my/progress",
    description: "Streaks, goals & daily nutrition",
    icon: "spark",
    membersOnly: true,
    membershipTier: false,
  },
] as const;

export const footerLinks = {
  gym: [
    { label: "Our clubs", href: "/#clubs" },
    { label: "Services", href: "/#services" },
    { label: "Pricing", href: "/#pricing" },
    { label: "Contact", href: "/#contact" },
  ],
  members: [
    { label: "Create account", href: "/signup" },
    { label: "Sign in", href: "/login" },
    { label: "Body map", href: "/body-map", membersOnly: true },
    { label: "Exercise library", href: "/exercises", membersOnly: true },
    { label: "Food lookup", href: "/foods" },
    { label: "Meal plans", href: "/meal-plans" },
    { label: "Member tools", href: "/tools", membersOnly: true },
  ],
} as const;
