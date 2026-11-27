import assert from "node:assert/strict";
import { test } from "node:test";
import { buildZaloOrderMessage, deliverySlotLabel, formatDeliveryDate } from "../src/lib/checkout-delivery.ts";
import { formatPrice, formatVnd } from "../src/lib/money.ts";

test("should label known delivery slots and keep unknown values as-is", () => {
  assert.equal(deliverySlotLabel("13h-17h"), "Chiều (13h - 17h)");
  assert.equal(deliverySlotLabel("6h-7h"), "6h-7h");
});

test("should format a date input value as dd/mm/yyyy and leave an empty value empty", () => {
  assert.equal(formatDeliveryDate("2026-12-05"), "05/12/2026");
  assert.equal(formatDeliveryDate(""), "");
});

test("should list products and delivery details in the Zalo message, skipping an empty note", () => {
  const request = {
    items: [{ name: "Ginger Shot", quantity: 2 }],
    phone: "0912345678",
    address: "1 Lê Lợi",
    district: "Quận 1",
    deliveryDate: "2026-12-05",
    deliveryTime: "Sáng (8h - 12h)",
    note: "",
  };
  const message = buildZaloOrderMessage(request);
  assert.match(message, /- Ginger Shot: số lượng 2/);
  assert.match(message, /Địa chỉ giao: 1 Lê Lợi, Quận 1\nNgày giao: 05\/12\/2026\nGiờ giao: Sáng \(8h - 12h\)\n\n/);
  assert.doesNotMatch(message, /Ghi chú/);
  assert.match(buildZaloOrderMessage({ ...request, note: "Gọi trước" }), /Ghi chú: Gọi trước/);
});

test("should show a pending label instead of 0đ when a price is missing", () => {
  assert.equal(formatVnd(1250000), "1.250.000đ");
  assert.equal(formatPrice(0), "0đ");
  assert.equal(formatPrice(null), "Đang cập nhật giá");
});
