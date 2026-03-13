import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export const PLANS = {
  free: {
    name: 'Free',
    price: 0,
    analyses_per_month: 3,
    features: [
      '3 meeting analyses per month',
      'All insight types included',
      'Export as text',
      'Share public links',
    ],
  },
  pro: {
    name: 'Pro',
    price: 12,
    price_id: process.env.STRIPE_PRO_PRICE_ID!,
    analyses_per_month: Infinity,
    features: [
      'Unlimited meeting analyses',
      'All insight types included',
      'Priority AI processing',
      'Export as PDF & text',
      'Share public links',
      'Analytics dashboard',
      'Email support',
    ],
  },
}

export async function createStripeCustomer(email: string, name: string) {
  return await stripe.customers.create({ email, name })
}

export async function createCheckoutSession(
  customerId: string,
  userId: string,
  returnUrl: string
) {
  return await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: process.env.STRIPE_PRO_PRICE_ID!, quantity: 1 }],
    success_url: `${returnUrl}/dashboard?upgraded=true`,
    cancel_url: `${returnUrl}/pricing`,
    metadata: { userId },
    subscription_data: { metadata: { userId } },
  })
}

export async function createBillingPortalSession(
  customerId: string,
  returnUrl: string
) {
  return await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${returnUrl}/dashboard`,
  })
}
