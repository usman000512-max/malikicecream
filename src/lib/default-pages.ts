/** Starting drafts for the policy pages. Admin, Content overrides them. */
export const POLICY_PAGES = {
  "privacy-policy": {
    title: "Privacy policy",
    body: `This page explains what the website stores about you and why.

## What we collect

- Your name, phone number, email and delivery address when you order or create an account
- What you ordered, how you chose to pay and whether the payment went through
- Messages you send through the contact form
- Your email address if you join the newsletter

Card and UPI details are entered with our payment provider, Razorpay. They do not reach our server and we do not store them.

## What we use it for

We use your details to prepare, deliver and support your order. We only send newsletters to people who ask for them.

## Cookies

The site sets three cookies it needs to work: one for your cart, one for your wishlist and one that keeps you signed in. It does not set advertising cookies.

## Who else sees it

Delivery staff see your name, phone number and address. Razorpay sees what it needs to process a payment. Our hosting and database providers store the data on our behalf.

## Your choices

You can edit your details and delete saved addresses in your account. To have your account removed, or to ask what we hold about you, use the contact page.`,
  },
  "terms-and-conditions": {
    title: "Terms and conditions",
    body: `These terms apply when you use this website or place an order.

## Orders

Your order is confirmed when you see an order number and, for online payments, when the payment has been verified. We may cancel an order if something is out of stock or we cannot reach your address. If you have paid, we refund you.

## Prices

Prices are in Indian rupees. The total at checkout, including any delivery fee and discount, is the amount you pay.

## Offers

Offers run while they are shown on the site. Only one offer or coupon applies to an order, and the cart picks the automatic offer unless you enter a code that saves more.

## Accounts

Keep your password to yourself. Tell us if you think someone else has used your account.

## Reviews

Reviews come from customers with an account and are checked before they appear. We do not publish abuse, personal details or advertising.`,
  },
  "shipping-policy": {
    title: "Shipping and delivery policy",
    body: `## Where we deliver

Enter your PIN code at checkout to see whether we reach you, and what delivery costs.

## Delivery times

If delivery slots are available, you choose one at checkout. We aim to arrive inside that window. Heavy rain and traffic can slow us down.

## When your order arrives

Ice cream does not wait. Please make sure someone is there to receive it, and put it in the freezer straight away. If nobody is available, we cannot leave it at the door.

## If it arrives melted

Take a photo and contact us the same day with your order number.

## Pickup

If you choose pickup, bring your order number to the store you selected.`,
  },
  "refund-policy": {
    title: "Refund and cancellation policy",
    body: `## Cancelling

You can cancel from your account until we start preparing your order. After that, contact us and we will tell you what is possible.

## Problems with an order

If something is missing, wrong, damaged or melted, contact us the same day with your order number and a photo. We will replace it or refund it.

## How refunds are paid

Online payments go back to the method you paid with. How quickly the money shows depends on your bank. For cash on delivery, we will agree a method with you.

## What we cannot refund

Because ice cream is perishable, we cannot take back an order that arrived in good condition.`,
  },
} as const;
export type PolicySlug = keyof typeof POLICY_PAGES;
