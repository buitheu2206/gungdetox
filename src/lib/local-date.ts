// YYYY-MM-DD in the visitor's timezone; toISOString() is UTC and is a day behind in Vietnam before 7am.
export function localDateValue(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// Pages are built on a UTC CI runner, so shown timestamps pin the shop's timezone instead of the machine's.
const SHOP_TIME_ZONE = "Asia/Ho_Chi_Minh";

// dd/mm/yyyy for timestamps shown to customers and admins.
export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("vi-VN", { timeZone: SHOP_TIME_ZONE, day: "2-digit", month: "2-digit", year: "numeric" });
}

// HH:mm:ss in the shop's timezone.
export function formatTime(value: string): string {
  return new Date(value).toLocaleTimeString("vi-VN", { timeZone: SHOP_TIME_ZONE });
}
