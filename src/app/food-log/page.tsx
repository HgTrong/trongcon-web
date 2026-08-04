import RequirePremium from "@/components/premium/RequirePremium";
import FoodLogPage from "@/components/food-log/FoodLogPage";

export const metadata = {
  title: "Nhật ký ăn uống",
};

export default function Page() {
  return (
    <RequirePremium title="Nhật ký ăn uống là tính năng Premium">
      <FoodLogPage />
    </RequirePremium>
  );
}
