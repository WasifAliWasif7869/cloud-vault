import { stripe } from "./stripe.shared.js";

export const createStripeCustomer = ({ email, name, userId }: { email: string; name: string; userId: string }) =>
  stripe.customers.create({
    email,
    name,
    metadata: { userId },
  });

export const detachCustomerPaymentMethods = async (customerId: string) => {
  const paymentMethods = await stripe.paymentMethods.list({
    customer: customerId,
  });
  await Promise.all(paymentMethods.data.map((paymentMethod) => stripe.paymentMethods.detach(paymentMethod.id)));
  return paymentMethods.data.length;
};
