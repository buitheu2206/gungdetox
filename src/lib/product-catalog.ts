// HTML for the /san-pham grids, shared by the build-time render and the browser refresh.
import { detoxPackages } from "./detox-packages.ts";
import {
  productCardHtml,
  comboCardHtml,
  comboVariantGroupCardHtml,
  setDetoxCardHtml,
  type ProductRow,
} from "./templates.ts";

type ComboSubgroup = "subscription" | "gift" | "loc";

export interface CatalogHtml {
  singles: string;
  sets: string;
  comboGroups: string;
  // Filled only for the "all" filter, which shows subscriptions in their own section.
  subscription: string;
}

// Combo giống nhau, chỉ khác số lượng (vd. 3/5/7 chai Sữa hạt) — gộp lại thành 1 card
// duy nhất có nút chọn số lượng, thay vì mỗi mức 1 card riêng biệt.
const VARIANT_GROUPS: { name: string; slugs: string[]; labels?: string[]; showIndividualCards?: boolean }[] = [
  {
    name: "Combo Ginger Shot — Hành trình 4 tháng",
    slugs: ["combo-3-thang-ginger-shot", "combo-2-thang-dau-ginger-shot", "combo-2-thang-sau-ginger-shot"],
    labels: ["4 tháng — Cam + Xanh + Đỏ + Thơm (112 chai)", "2 tháng đầu — Cam + Xanh (56 chai)", "2 tháng sau — Đỏ + Thơm (56 chai)"],
    showIndividualCards: true,
  },
  {
    name: "Combo Sữa hạt",
    slugs: ["combo-3-chai-sua-hat", "combo-5-chai-sua-hat", "combo-7-chai-sua-hat"],
  },
];

const COMBO_SUBGROUPS: { key: ComboSubgroup; title: string }[] = [
  { key: "gift", title: "🎁 Set quà tặng" },
  { key: "subscription", title: "🔄 Combo thuê bao — giao định kỳ" },
  { key: "loc", title: "🍹 Lốc nhiều lon — mua 1 lần" },
];

const EMPTY_HTML = "<p>Chưa có sản phẩm.</p>";
const detoxPackageSlugs = new Set(detoxPackages.map((packageOption) => packageOption.slug));

// Combo type gồm nhiều loại rất khác nhau (combo thuê bao định kỳ, set quà tặng 1 lần,
// lốc nhiều lon mua 1 lần) — trước đây dồn chung 1 lưới trông lộn xộn vì không cùng bản
// chất. Phân loại lại theo category/slug để hiện thành 3 nhóm riêng, có tiêu đề rõ ràng.
function comboSubgroup(p: ProductRow): ComboSubgroup {
  if (p.category === "qua-tang") return "gift";
  if (p.slug.startsWith("combo-loc-")) return "loc";
  return "subscription";
}

function variantGroupsHtml(combos: ProductRow[]): string {
  return VARIANT_GROUPS.map((group) => {
    const variants = group.slugs
      .map((slug) => combos.find((p) => p.slug === slug))
      .filter((p): p is ProductRow => Boolean(p));
    const labels = group.labels ? variants.map((p) => group.labels![group.slugs.indexOf(p.slug)]) : undefined;
    return variants.length ? comboVariantGroupCardHtml(group.name, variants, labels) : "";
  }).join("");
}

function comboCardsBySubgroup(combos: ProductRow[]): Map<ComboSubgroup, string> {
  // Tách các combo thuộc 1 nhóm variant ra gộp thành 1 card, phần còn lại vẫn hiện riêng lẻ như cũ
  const groupedSlugs = new Set(VARIANT_GROUPS.filter((g) => !g.showIndividualCards).flatMap((g) => g.slugs));
  const ungroupedCombos = combos.filter((p) => !groupedSlugs.has(p.slug));
  return new Map(COMBO_SUBGROUPS.map(({ key }) => {
    const cardsHtml = ungroupedCombos.filter((p) => comboSubgroup(p) === key).map(comboCardHtml).join("");
    // Nhóm variant (Combo Sữa hạt) luôn thuộc "combo thuê bao"
    return [key, key === "subscription" ? variantGroupsHtml(combos) + cardsHtml : cardsHtml];
  }));
}

export function renderCatalogHtml(products: ProductRow[], filter = "all"): CatalogHtml {
  const singles = products.filter((p) => p.type === "single");
  const sets = products.filter((p) => p.type === "set");
  const combos = products.filter((p) => p.type === "combo" && !detoxPackageSlugs.has(p.slug));
  const comboCards = comboCardsBySubgroup(combos);
  const showSubscriptionSection = filter === "all" && Boolean(comboCards.get("subscription"));

  const comboGroups = COMBO_SUBGROUPS
    .filter(({ key }) => comboCards.get(key) && !(showSubscriptionSection && key === "subscription"))
    .map(({ key, title }) =>
      `<div class="combo-subgroup" data-combo-subgroup="${key}"><h3>${title}</h3><div class="grid">${comboCards.get(key)}</div></div>`)
    .join("");

  return {
    singles: singles.length ? singles.map(productCardHtml).join("") : EMPTY_HTML,
    sets: sets.length ? sets.map((p, i) => setDetoxCardHtml(p, i + 1)).join("") : EMPTY_HTML,
    comboGroups: combos.length ? comboGroups : EMPTY_HTML,
    subscription: showSubscriptionSection ? `<div class="grid">${comboCards.get("subscription")}</div>` : "",
  };
}
