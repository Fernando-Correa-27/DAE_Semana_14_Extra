import { useRef, useState } from "react";
import { orderTotal } from "./orderTotal.js";
import { validateOrder } from "./validateOrder.js";

export const STEPS = ["datos", "pago", "resumen"];
export const EMPTY_FORM = { name: "", email: "", phone: "", address: "", method: "card" };

const FIELDS_BY_STEP = {
  datos: ["name", "email", "phone", "address"],
  pago: ["payment"],
  resumen: [],
};

// Checkout hook. The steps are "datos" -> "pago" -> "resumen" and, once the order is created, "confirmado".
// `createOrder` is injected (like fetchPlans in S11) so tests can control when and how the server answers.
export function useCheckout({ lines, catalog, createOrder }) {
  const [step, setStep] = useState("datos");
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  // A ref guards the payment at the exact instant of the click. `submitting` is React state: two clicks in the
  // same tick both read the old value, so state alone cannot stop the second request.
  const inFlight = useRef(false);

  const toOrder = () => ({
    customer: { name: form.name, email: form.email, phone: form.phone, address: form.address },
    lines: lines.map((line) => ({ productId: line.productId, qty: line.qty, price: line.price })),
    payment: { method: form.method },
  });

  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }));

  const next = () => {
    if (step === "resumen" || step === "confirmado") return false;

    const currentFields = FIELDS_BY_STEP[step];
    const found = validateOrder(toOrder(), catalog).filter((e) => currentFields.includes(e.field));
    if (found.length > 0) {
      setErrors(Object.fromEntries(found.map((e) => [e.field, e.code])));
      return false;
    }

    setErrors({});
    setStep(STEPS[STEPS.indexOf(step) + 1]);
    return true;
  };

  const back = () => {
    const index = STEPS.indexOf(step);
    if (index <= 0) return;
    setErrors({});
    setError(null);
    setStep(STEPS[index - 1]);
  };

  const submit = async () => {
    if (step !== "resumen" || inFlight.current) return null;

    inFlight.current = true;
    setSubmitting(true);
    setError(null);
    try {
      const created = await createOrder({ ...toOrder(), total: orderTotal(lines, catalog).total });
      setOrder(created);
      setStep("confirmado");
      return created;
    } catch (err) {
      setError(err);
      return null;
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  const reset = () => {
    inFlight.current = false;
    setStep("datos");
    setForm({ ...EMPTY_FORM });
    setErrors({});
    setSubmitting(false);
    setOrder(null);
    setError(null);
  };

  return { step, form, errors, submitting, order, error, setField, next, back, submit, reset };
}
