import FoodLookupPage from "@/components/foods/FoodLookupPage";

export const metadata = {
  title: "Food macro lookup",
  description: "Search foods and view calories, protein, carbs, and fat per serving.",
};

export default function Page() {
  return <FoodLookupPage />;
}
