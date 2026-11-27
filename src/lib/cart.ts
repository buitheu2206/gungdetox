// Checkout cart rules, kept free of the DOM so they can be unit tested.
export interface CartItem {
  slug: string;
  quantity: number;
}

// Adding a product already in the cart raises that line's quantity instead of adding a second line.
export function addCartItem(cart: CartItem[], slug: string, quantity: number): CartItem[] {
  if (!cart.some((item) => item.slug === slug)) return [...cart, { slug, quantity }];
  return cart.map((item) => (item.slug === slug ? { ...item, quantity: item.quantity + quantity } : item));
}

// Going below one bottle removes the line rather than keeping a zero-quantity item.
export function changeCartQuantity(cart: CartItem[], index: number, delta: 1 | -1): CartItem[] {
  return cart.flatMap((item, i) => {
    if (i !== index) return [item];
    const quantity = item.quantity + delta;
    return quantity > 0 ? [{ ...item, quantity }] : [];
  });
}

export function removeCartItem(cart: CartItem[], index: number): CartItem[] {
  return cart.filter((_, i) => i !== index);
}
