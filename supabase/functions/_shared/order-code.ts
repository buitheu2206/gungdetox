// Mã đơn hiển thị cho khách/admin — không phải khoá chính thật (vẫn là uuid `orders.id`),
// chỉ để dễ đọc/dễ nói qua điện thoại: 6 số cuối SĐT + 6 ký tự đầu của id.
// Must match the SQL formula in lookup_order (supabase/migrations/20261019100129_order_lookup_newest_first.sql).
export function orderCode(phone: string, id: string): string {
  const phoneSuffix = phone.replace(/\D/g, "").slice(-6);
  const idPrefix = id.replace(/-/g, "").slice(0, 6).toUpperCase();
  return `${phoneSuffix}-${idPrefix}`;
}
