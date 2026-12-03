// Client-side catalog filter. It is a PURE function: it never mutates `products`.
//
//   query     text searched in the product name; case-insensitive, outer spaces ignored ("" does not filter)
//   category  category name; "all" (or "") does not filter
//   maxPrice  maximum price in CENTS, inclusive; null does not filter
//
// The three filters are COMBINED: a product is shown only when it satisfies every active filter.
// It returns a new array that keeps the original order.
export function filterProducts(products, { query = "", category = "all", maxPrice = null } = {}) {
  const text = String(query ?? "").trim().toLowerCase();
  const selectedCategory = category ?? "all";

  return products.filter((product) => {
    const matchesText = text === "" || String(product.name).toLowerCase().includes(text);
    const matchesCategory =
      selectedCategory === "all" || selectedCategory === "" || product.category === selectedCategory;
    const matchesPrice = maxPrice === null || maxPrice === undefined || product.price <= maxPrice;

    return matchesText && matchesCategory && matchesPrice;
  });
}
