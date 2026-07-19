import RequirePremium from "@/components/premium/RequirePremium";
import ToolsPage from "@/components/tools/ToolsPage";

export const metadata = {
  title: "Tools",
};

export default function Page() {
  return (
    <RequirePremium title="Calculators are Premium">
      <ToolsPage />
    </RequirePremium>
  );
}
