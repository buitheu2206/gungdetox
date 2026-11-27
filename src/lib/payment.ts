// Dùng chung hướng dẫn chuyển khoản ở bước xác nhận và sau khi tạo đơn.
import { formatVnd } from "./money.ts";

export const DEPOSIT_AMOUNT = 200_000;
export const DEPOSIT_LABEL = `Cọc ${formatVnd(DEPOSIT_AMOUNT)}`;
export const BANK_ACCOUNT = {
  bankName: "Vietcombank",
  // VietQR identifies the bank by its BIN.
  bankBin: "970436",
  number: "1065425789",
  holder: "HKD GUNG DETOX",
} as const;
export const BANK_QR_URL = `https://img.vietqr.io/image/${BANK_ACCOUNT.bankBin}-${BANK_ACCOUNT.number}-qr_only.png`;
const BANK_TRANSFER_PREFIX = "WEB";

export function getPaymentInstructions(isDeposit: boolean, orderCode?: string) {
  const transferContent = orderCode ? `${BANK_TRANSFER_PREFIX} ${orderCode}` : "";
  const qrUrl = new URL(BANK_QR_URL);
  if (isDeposit) qrUrl.searchParams.set("amount", String(DEPOSIT_AMOUNT));
  if (transferContent) qrUrl.searchParams.set("addInfo", transferContent);

  return {
    paymentMethod: "bank_transfer",
    qrUrl: qrUrl.toString(),
    transferContent,
    title: isDeposit ? "💳 Thông tin chuyển khoản tiền cọc" : "💳 Thông tin chuyển khoản",
    instructions: isDeposit
      ? `${DEPOSIT_LABEL} để xác nhận đơn. Tiệm xác nhận đơn sau khi nhận tiền cọc.`
      : "Vui lòng chuyển khoản trước khi giao hàng.",
    orderNote: isDeposit ? `${DEPOSIT_LABEL} qua chuyển khoản để xác nhận đơn` : "",
  };
}
