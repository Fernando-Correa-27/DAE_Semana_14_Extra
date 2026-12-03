export const PAYMENT_METHODS = ["card", "yape"];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^9\d{8}$/;

const isText = (value) => typeof value === "string";

// Server-side validation of a COMPLETE order. It returns every error as { field, code } and never throws for bad
// data: a value that is not text is invalid, not a crash. The browser may repeat these checks to help, but this is
// the validation that decides whether an order is created.
export function validateOrder(order, catalog) {
  const errors = [];
  const customer = order?.customer ?? {};
  const products = Array.isArray(catalog) ? catalog : [];

  if (!isText(customer.name) || customer.name.trim().length < 3) {
    errors.push({ field: "name", code: "nombre" });
  }
  if (!isText(customer.email) || !EMAIL.test(customer.email.trim())) {
    errors.push({ field: "email", code: "email" });
  }
  if (!isText(customer.phone) || !PHONE.test(customer.phone.trim())) {
    errors.push({ field: "phone", code: "telefono" });
  }
  if (!isText(customer.address) || customer.address.trim().length < 5) {
    errors.push({ field: "address", code: "direccion" });
  }

  const lines = Array.isArray(order?.lines) ? order.lines : [];
  if (lines.length === 0) {
    errors.push({ field: "lines", code: "vacio" });
  } else {
    lines.forEach((line, index) => {
      const product = products.find((p) => p.id === line?.productId);
      if (!product) {
        errors.push({ field: `lines[${index}]`, code: "producto" });
        return;
      }
      const qty = line?.qty;
      if (!Number.isInteger(qty) || qty < 1) {
        errors.push({ field: `lines[${index}]`, code: "cantidad" });
        return;
      }
      if (qty > product.stock) {
        errors.push({ field: `lines[${index}]`, code: "stock" });
      }
    });
  }

  const method = order?.payment?.method;
  if (!PAYMENT_METHODS.includes(method)) {
    errors.push({ field: "payment", code: "pago" });
  }

  return errors;
}
