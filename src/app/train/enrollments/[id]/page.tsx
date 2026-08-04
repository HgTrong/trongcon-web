import { EnrollmentDetailPage } from "@/components/train/ThisWeekPage";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Chương trình đã đăng ký" };

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <EnrollmentDetailPage enrollmentId={Number(id)} />;
}
