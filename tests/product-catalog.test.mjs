import assert from "node:assert/strict";
import { test } from "node:test";
import { renderCatalogHtml } from "../src/lib/product-catalog.ts";

const product = (slug, type, extra = {}) => ({ slug, type, name: slug, price: 100000, ...extra });
const products = [
  product("ginger-cam", "single", { category: "ginger-shot" }),
  product("set-1-xanh", "set"),
  product("combo-3-chai-sua-hat", "combo"),
  product("combo-5-chai-sua-hat", "combo"),
  product("set-qua-tet", "combo", { category: "qua-tang" }),
  product("combo-loc-kombucha", "combo"),
];

test("should move subscription combos into their own section on the all filter", () => {
  const catalog = renderCatalogHtml(products);
  assert.match(catalog.subscription, /variant-group/);
  assert.doesNotMatch(catalog.comboGroups, /data-combo-subgroup="subscription"/);
  assert.match(catalog.comboGroups, /data-combo-subgroup="gift"/);
  assert.match(catalog.comboGroups, /data-combo-subgroup="loc"/);
});

test("should keep subscription combos inside combo groups on other filters", () => {
  const catalog = renderCatalogHtml(products, "combo");
  assert.equal(catalog.subscription, "");
  assert.match(catalog.comboGroups, /data-combo-subgroup="subscription"/);
});

test("should merge quantity variants into one card", () => {
  const catalog = renderCatalogHtml(products, "combo");
  assert.equal(catalog.comboGroups.match(/variant-group/g)?.length, 1);
  assert.doesNotMatch(catalog.comboGroups, /href="\/san-pham\/combo-5-chai-sua-hat"/);
});

test("should show an empty message for product types with no items", () => {
  const catalog = renderCatalogHtml([]);
  assert.equal(catalog.singles, "<p>Chưa có sản phẩm.</p>");
  assert.equal(catalog.comboGroups, "<p>Chưa có sản phẩm.</p>");
  assert.equal(catalog.subscription, "");
});
