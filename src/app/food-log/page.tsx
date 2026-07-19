import RequirePremium from "@/components/premium/RequirePremium";
import FoodLogPage from "@/components/food-log/FoodLogPage";

export const metadata = {
  title: "Food diary",
};

export default function Page() {
  return (
    <RequirePremium title="Food diary is Premium">
      <FoodLogPage />
    </RequirePremium>
  );
}
