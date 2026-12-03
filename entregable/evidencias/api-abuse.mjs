import { createOrder } from "../../src/shop/createOrder.js";
import { PRODUCTS } from "../../src/data/products.js";

const base = {
  customer: {
    name: "Ana Torres",
    email: "ana@example.com",
    phone: "987654321",
    address: "Av. Cayma 123, Arequipa",
  },
  payment: { method: "yape" },
};

const abusive = {
  ...base,
  lines: [{ productId: 3, qty: 999, price: 1 }],
  total: 1,
};

const cheap = {
  ...base,
  lines: [{ productId: 3, qty: 1, price: 1 }],
  total: 1,
};

try {
  await createOrder(abusive, PRODUCTS);
  console.log("ABUSO: el pedido se creó (no debía)");
} catch (error) {
  console.log("ABUSO: rechazado ->", error.message, JSON.stringify(error.errors));
}

const order = await createOrder(cheap, PRODUCTS);
console.log("PRECIO ALTERADO: creado", JSON.stringify({
  id: order.id,
  lines: order.lines,
  subtotal: order.subtotal,
  shipping: order.shipping,
  total: order.total,
}));
