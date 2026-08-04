export const discoverTabs = [
  {
    href: "/co-so-vat-chat",
    label: "Cơ sở vật chất",
    short: "Thiết bị & tiện ích",
  },
  {
    href: "/kien-thuc",
    label: "Kiến thức tập luyện",
    short: "Blog & mẹo",
  },
  {
    href: "/hoi-dap",
    label: "Tìm câu trả lời",
    short: "Câu hỏi thường gặp",
  },
  {
    href: "/chuan-bi",
    label: "Chuẩn bị gì trước",
    short: "Checklist lần đầu",
  },
] as const;

export type DiscoverTabHref = (typeof discoverTabs)[number]["href"];
