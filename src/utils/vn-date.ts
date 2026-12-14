/* Tiện ích ngày theo múi giờ cố định. */

/*
 * Ngày (yyyy-mm-dd) của một mốc thời gian theo múi giờ chỉ định.
 * Dùng cho các nhãn "hôm nay" gắn với một timezone nghiệp vụ (vd. thống kê đơn
 * đặt theo Asia/Ho_Chi_Minh): tránh lệch ngày so với `toISOString()` vì hàm đó
 * luôn trả theo UTC (00:00–06:59 giờ VN sẽ rơi vào ngày hôm trước).
 */
export function dateInTimeZone(moment: Date, timeZone: string): string {
  if (Number.isNaN(moment.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(moment);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
