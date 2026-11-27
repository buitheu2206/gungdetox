// Vietnamese đồng labels shared by cards, checkout and admin.
export const PRICE_PENDING_LABEL = "Đang cập nhật giá";

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString("vi-VN")}đ`;
}

// A missing price stays visible as "pending" instead of reading as 0đ (free).
export function formatPrice(amount?: number | null): string {
  return amount != null ? formatVnd(amount) : PRICE_PENDING_LABEL;
}
