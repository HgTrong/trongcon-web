export type ToolTab = "tdee" | "macros" | "orm";

export const toolTabs: {
  id: ToolTab;
  label: string;
  title: string;
  description: string;
}[] = [
  {
    id: "tdee",
    label: "Calo",
    title: "Calo hàng ngày (TDEE)",
    description: "Ước lượng đốt cháy và lượng ăn theo mục tiêu của bạn.",
  },
  {
    id: "macros",
    label: "Macro",
    title: "Chia macro",
    description: "Đổi calo ngày thành gram đạm, carb và chất béo.",
  },
  {
    id: "orm",
    label: "1RM",
    title: "One-rep max",
    description: "Ước lượng mức tạ tối đa từ một set nặng.",
  },
];

/** Activity levels — values must match API `activity_level`. */
export const activityLevels = [
  {
    value: "sedentary",
    title: "Ít vận động",
    frequency: "Gần như không tập",
    detail: "Ngồi nhiều, 0–1 lần đi bộ nhẹ / tuần.",
  },
  {
    value: "light",
    title: "Nhẹ",
    frequency: "1–3 buổi / tuần",
    detail: "Gym nhẹ, yoga hoặc đi bộ nhanh vài lần/tuần.",
  },
  {
    value: "moderate",
    title: "Trung bình",
    frequency: "3–5 buổi / tuần",
    detail: "Tập gym hoặc thể thao hầu hết các ngày trong tuần.",
  },
  {
    value: "active",
    title: "Năng động",
    frequency: "6–7 buổi / tuần",
    detail: "Tập nặng gần như mỗi ngày, hoặc công việc vận động + gym.",
  },
  {
    value: "very_active",
    title: "Rất năng động",
    frequency: "2 buổi/ngày hoặc lao động nặng",
    detail: "Tập 2 buổi/ngày, lao động nặng, hoặc lịch vận động viên.",
  },
] as const;

export const calorieGoals = [
  {
    value: "weight_loss",
    title: "Giảm cân",
    detail: "Khoảng 0,5 kg/tuần — thâm hụt vừa phải.",
  },
  {
    value: "mild_weight_loss",
    title: "Giảm chậm",
    detail: "Khoảng 0,25 kg/tuần — dễ duy trì hơn.",
  },
  {
    value: "maintain",
    title: "Duy trì",
    detail: "Giữ cân hiện tại.",
  },
  {
    value: "mild_weight_gain",
    title: "Tăng nạc nhẹ",
    detail: "Thặng dư nhỏ để tăng cơ dần.",
  },
  {
    value: "weight_gain",
    title: "Tăng cân",
    detail: "Thặng dư lớn hơn để tăng size nhanh hơn.",
  },
] as const;

export const macroPresets = [
  {
    value: "balanced",
    title: "Cân bằng",
    detail: "40% carb · 30% đạm · 30% béo — tập luyện chung.",
  },
  {
    value: "high_protein",
    title: "Cao đạm",
    detail: "30% carb · 40% đạm · 30% béo — cut hoặc ưu tiên cơ.",
  },
  {
    value: "low_carb",
    title: "Ít carb",
    detail: "20% carb · 40% đạm · 40% béo — ít tinh bột.",
  },
  {
    value: "ketogenic",
    title: "Keto",
    detail: "5% carb · 25% đạm · 70% béo — rất ít carb.",
  },
] as const;
