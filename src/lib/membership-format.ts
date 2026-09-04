/** Membership durations stack when renewed back-to-back, so `end_date` can sit far beyond
 * any single purchased plan's own length — labelling the card by the last plan bought
 * (e.g. "1 Tháng") while days-left reads in the hundreds reads as a bug. Keep the headline
 * generic and let the days-left line carry the real, accumulated duration. */
export function daysLeft(endDate: string): number {
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((end.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
}

export function formatDaysLeftLabel(days: number): string {
  if (days < 0) return "Đã hết hạn";
  if (days === 0) return "Hết hạn hôm nay";
  if (days >= 60) {
    const months = Math.round(days / 30);
    return `Còn ${days} ngày hiệu lực (~${months} tháng)`;
  }
  return `Còn ${days} ngày hiệu lực`;
}
