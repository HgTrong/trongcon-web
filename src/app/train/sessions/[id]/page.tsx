import SessionPlayerPage from "@/components/train/SessionPlayerPage";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Buổi tập" };

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <SessionPlayerPage sessionId={Number(id)} />;
}
