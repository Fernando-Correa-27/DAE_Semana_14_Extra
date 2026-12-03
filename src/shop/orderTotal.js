export const SHIPPING_COST = 1000; // S/ 10.00
export const FREE_SHIPPING_FROM = 20000; // free shipping from S/ 200.00, inclusive

// Totals for an order. Everything is an INTEGER number of cents.
//
//   lines    [{ productId, qty, price? }]   `price` is what the browser saw: it is NOT used
//   catalog  [{ id, price, ... }]           the catalog price is the one that counts
//
// subtotal = sum of (catalog price x qty); shipping = SHIPPING_COST unless there is nothing to ship or the
// subtotal reaches FREE_SHIPPING_FROM (inclusive); total = subtotal + shipping.
export function orderTotal(lines, catalog) {
  let subtotal = 0;

  for (const line of lines) {
    const product = catalog.find((p) => p.id === line.productId);
    if (!product) throw new Error(`Producto desconocido: ${line.productId}`);
    subtotal += product.price * line.qty;
  }

  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COST;
  return { subtotal, shipping, total: subtotal + shipping };
}
