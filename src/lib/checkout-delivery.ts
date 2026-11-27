// Delivery choices for checkout and the texts built from them (order note, Zalo message).

export const DELIVERY_SLOTS = [
  { value: "8h-12h", icon: "☀️", title: "Sáng", hours: "8h - 12h" },
  { value: "13h-17h", icon: "🌤️", title: "Chiều", hours: "13h - 17h" },
  { value: "18h-21h", icon: "🌙", title: "Tối", hours: "18h - 21h" },
] as const;

export const DELIVERY_DISTRICTS = [
  "Quận 1", "Quận 3", "Quận 4", "Quận 5", "Quận 6", "Quận 7", "Quận 8", "Quận 10", "Quận 11", "Quận 12",
  "Bình Thạnh", "Bình Tân", "Gò Vấp", "Phú Nhuận", "Tân Bình", "Tân Phú", "Thủ Đức",
  "Bình Chánh", "Cần Giờ", "Củ Chi", "Hóc Môn", "Nhà Bè",
];

// Picking this asks the customer to talk to the shop before ordering.
export const OUTSIDE_DELIVERY_AREA = "Khác";

export function deliverySlotLabel(value: string): string {
  const slot = DELIVERY_SLOTS.find((option) => option.value === value);
  return slot ? `${slot.title} (${slot.hours})` : value;
}

// <input type="date"> value (yyyy-mm-dd) to dd/mm/yyyy.
export function formatDeliveryDate(dateValue: string): string {
  if (!dateValue) return "";
  const [year, month, day] = dateValue.split("-");
  return `${day}/${month}/${year}`;
}

export interface ZaloOrderRequest {
  items: { name: string; quantity: number }[];
  phone: string;
  address: string;
  district: string;
  deliveryDate: string;
  deliveryTime: string;
  note: string;
}

export function buildZaloOrderMessage(request: ZaloOrderRequest): string {
  const selectedProducts = request.items.map((item) => `- ${item.name}: số lượng ${item.quantity}`).join("\n");
  const deliveryDetails = [
    `Số điện thoại: ${request.phone}`,
    `Địa chỉ giao: ${request.address}, ${request.district}`,
    `Ngày giao: ${formatDeliveryDate(request.deliveryDate)}`,
    `Giờ giao: ${request.deliveryTime}`,
    ...(request.note ? [`Ghi chú: ${request.note}`] : []),
  ].join("\n");
  return `Chào tiệm GỪNG DETOX, mình đang muốn mua:\n${selectedProducts}\n\n${deliveryDetails}\n\nNhờ tiệm tư vấn thêm và hướng dẫn mình đặt hàng, thanh toán nhé. Cảm ơn tiệm!`;
}
