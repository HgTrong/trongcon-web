import RequirePremium from "@/components/premium/RequirePremium";
import ArticlesPage from "@/components/articles/ArticlesPage";

export const metadata = {
  title: "Articles",
  description: "Training tips, nutrition guides, and gym know-how from TrongCon.",
};

export default function Page() {
  return (
    <RequirePremium title="Articles are Premium">
      <ArticlesPage />
    </RequirePremium>
  );
}
