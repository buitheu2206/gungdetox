import assert from "node:assert/strict";
import { test } from "node:test";
import { addCartItem, changeCartQuantity, removeCartItem } from "../src/lib/cart.ts";

test("should merge a repeated product into its existing cart line", () => {
  const cart = addCartItem([{ slug: "ginger-shot", quantity: 2 }], "ginger-shot", 3);
  assert.deepEqual(cart, [{ slug: "ginger-shot", quantity: 5 }]);
});

test("should append a new product as its own line without mutating the old cart", () => {
  const original = [{ slug: "ginger-shot", quantity: 1 }];
  const cart = addCartItem(original, "kombucha", 2);
  assert.deepEqual(cart, [{ slug: "ginger-shot", quantity: 1 }, { slug: "kombucha", quantity: 2 }]);
  assert.deepEqual(original, [{ slug: "ginger-shot", quantity: 1 }]);
});

test("should change only the chosen line's quantity", () => {
  const cart = [{ slug: "a", quantity: 1 }, { slug: "b", quantity: 2 }];
  assert.deepEqual(changeCartQuantity(cart, 1, 1), [{ slug: "a", quantity: 1 }, { slug: "b", quantity: 3 }]);
  assert.deepEqual(changeCartQuantity(cart, 1, -1), [{ slug: "a", quantity: 1 }, { slug: "b", quantity: 1 }]);
});

test("should remove a line when its quantity drops below one", () => {
  assert.deepEqual(changeCartQuantity([{ slug: "a", quantity: 1 }, { slug: "b", quantity: 2 }], 0, -1), [{ slug: "b", quantity: 2 }]);
});

test("should remove the line at the given index", () => {
  assert.deepEqual(removeCartItem([{ slug: "a", quantity: 1 }, { slug: "b", quantity: 2 }], 0), [{ slug: "b", quantity: 2 }]);
});
