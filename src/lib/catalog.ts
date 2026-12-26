import { products, getMinPrice, searchProducts } from "@/lib/data/products";
import { resolveCategoryId } from "@/lib/data/reference";

export function parseFilters(query: URLSearchParams) {
  const read = (key: string) => query.get(key) || "";
  const amount = (key: string) => /^\d{1,15}$/.test(read(key)) ? read(key) : "";
  return {
    q: read("q").trim(), category: resolveCategoryId(read("category")), brand: read("brand"),
    min: amount("min"), max: amount("max"), stock: read("stock"),
    offer: read("offer"), sort: read("sort") || "popular",
  };
}
export type Filters = ReturnType<typeof parseFilters>;

export function updateFilters(current: URLSearchParams, patch: Partial<Filters>) {
  const next = new URLSearchParams(current);
  for (const [key, value] of Object.entries(patch)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  next.delete("page");
  return next;
}

export function matchingProducts(filters: Filters) {
  const list = (filters.q ? searchProducts(filters.q) : products).filter(p =>
    (!filters.category || p.categoryId === filters.category) &&
    (!filters.brand || p.brandId === filters.brand) &&
    (!filters.min || getMinPrice(p) >= Number(filters.min)) &&
    (!filters.max || getMinPrice(p) <= Number(filters.max)) &&
    (filters.stock !== "in" || (p.stockQty > 0 && ["in_stock", "low_stock"].includes(p.stockStatus))) &&
    (filters.offer !== "1" || p.packages.some(pkg => pkg.oldPrice && pkg.oldPrice > pkg.price))
  );
  switch (filters.sort) {
    case "price-asc": return list.sort((a,b) => getMinPrice(a) - getMinPrice(b));
    case "price-desc": return list.sort((a,b) => getMinPrice(b) - getMinPrice(a));
    case "rating": return list.sort((a,b) => b.rating - a.rating);
    case "newest":
      // Demo fixtures have no dates. Use their insertion order as a stable fallback.
      return list.sort((a,b) => (Date.parse(b.createdAt || "") || 0) - (Date.parse(a.createdAt || "") || 0)
        || products.indexOf(b) - products.indexOf(a));
    default: return list.sort((a,b) => b.reviewCount * b.rating - a.reviewCount * a.rating);
  }
}
