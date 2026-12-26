/**
 * The Saudi season for a date, as people in the desert name it.
 *
 * Only the three seasons whose start dates agree across the sources we read are
 * included: Suhail 24 August, Al-Wasm 16 October, Al-Murabba'aniyah 7 December
 * (39 days; Sabq, 6 December 2025). Dates can differ by a day or two between
 * astronomers. Outside them the app counts down to the rise of Suhail.
 */
export interface SeasonInfo {
  title: string;
  line: string;
}

/** Month and day as one number, so 7 December is 1207. */
const monthDay = (d: Date) => (d.getMonth() + 1) * 100 + d.getDate();

export function daysUntilSuhail(today: Date): number {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let rise = new Date(today.getFullYear(), 7, 24);
  if (rise < start) rise = new Date(today.getFullYear() + 1, 7, 24);
  return Math.round((rise.getTime() - start.getTime()) / 86_400_000);
}

function waitLine(days: number): string {
  if (days === 1) return "بكرة يطلع سهيل";
  if (days === 2) return "باقي يومين على طلوعه";
  return `باقي ${days} ${days <= 10 ? "أيام" : "يوم"} على طلوعه`;
}

export function currentSeason(today: Date = new Date()): SeasonInfo {
  const md = monthDay(today);
  if (md >= 824 && md <= 1015) return { title: "طلع سهيل", line: "الليل بدأ يبرد، ولا تأمن السيل" };
  if (md >= 1016 && md <= 1206) return { title: "الوسم", line: "موسم المطر، ابعد عن بطون الأودية" };
  if (md >= 1207 || md <= 114) return { title: "المربعانية", line: "برد الليل قوي، خذ دفا زيادة" };
  return { title: "ننتظر سهيل", line: waitLine(daysUntilSuhail(today)) };
}
