// Shop contact channels shared by every page; change the number here only.
export const SHOP_PHONE = "0888267009";
export const SHOP_PHONE_DISPLAY = "0888 267 009";
export const SHOP_PHONE_E164 = `+84${SHOP_PHONE.slice(1)}`;
export const SHOP_TEL_URL = `tel:${SHOP_PHONE}`;
export const ZALO_URL = `https://zalo.me/${SHOP_PHONE}`;
export const MESSENGER_URL = "https://m.me/gungdetox";

// Static QR (480px) encoding ZALO_URL; regenerate public/images/zalo-qr.png if the phone number changes.
export const ZALO_QR_IMAGE = "/images/zalo-qr.png";
