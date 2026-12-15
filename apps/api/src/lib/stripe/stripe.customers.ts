import { stripe } from "./stripe.shared.js";

export const createStripeCustomer = ({ email, name, userId }: { email: string; name: string; userId: string }) =>
  stripe.customers.create({
    email,
    name,
    metadata: { userId },
  });

export const setDefaultCustomerPaymentMethod = ({
  customerId,
  paymentMethodId,
}: {
  customerId: string;
  paymentMethodId: string;
}) =>
  stripe.customers.update(customerId, {
    invoice_settings: { default_payment_method: paymentMethodId },
  });

export const detachCustomerPaymentMethods = async (customerId: string, exceptPaymentMethodId?: string) => {
  const paymentMethods = await stripe.paymentMethods.list({
    customer: customerId,
  });
  const detachable = paymentMethods.data.filter((paymentMethod) => paymentMethod.id !== exceptPaymentMethodId);
  await Promise.all(detachable.map((paymentMethod) => stripe.paymentMethods.detach(paymentMethod.id)));
  return detachable.length;
};
