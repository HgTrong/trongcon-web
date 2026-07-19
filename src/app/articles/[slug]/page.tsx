import RequirePremium from "@/components/premium/RequirePremium";
import ArticleDetailPage from "@/components/articles/ArticleDetailPage";

export const metadata = {
  title: "Article",
};

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return (
    <RequirePremium title="Article details are Premium">
      <ArticleDetailPage slug={slug} />
    </RequirePremium>
  );
}
