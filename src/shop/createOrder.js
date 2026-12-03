import { orderTotal } from "./orderTotal.js";
import { validateOrder } from "./validateOrder.js";

let counter = 0;

// Server logic when an order arrives (in the course this would be the Django REST Framework view).
//
// It never trusts the browser: it validates the complete order, recalculates subtotal/shipping/total with the
// catalog and stores the catalog name and price of every line. `payload.total` and each `line.price` are ignored.
export async function createOrder(payload, catalog) {
  const errors = validateOrder(payload, catalog);
  if (errors.length > 0) {
    throw Object.assign(new Error("Pedido inválido"), { errors });
  }

  const { subtotal, shipping, total } = orderTotal(payload.lines, catalog);
  counter += 1;

  return {
    id: `PED-${String(counter).padStart(4, "0")}`,
    status: "creado",
    customer: {
      name: payload.customer.name,
      email: payload.customer.email,
      phone: payload.customer.phone,
      address: payload.customer.address,
    },
    payment: { method: payload.payment.method },
    lines: payload.lines.map((line) => {
      const product = catalog.find((p) => p.id === line.productId);
      return {
        productId: line.productId,
        name: product.name,
        qty: line.qty,
        unitPrice: product.price,
      };
    }),
    subtotal,
    shipping,
    total,
  };
}
