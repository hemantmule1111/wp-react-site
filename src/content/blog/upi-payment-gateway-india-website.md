---
title: 'UPI, Cards and Payment Gateways: Choosing the Right Setup for Your Website'
date: 2026-12-12T04:30:00Z
updated: 2026-12-12T04:30:00Z
excerpt: >-
  A practical guide for Indian businesses taking payments online: payment
  methods, choosing a gateway, the documents you'll need and the technical
  details that prevent lost orders.
description: >-
  How Indian businesses can accept UPI, cards and net banking online: choosing
  a payment gateway, KYC documents and integration best practices.
image: /images/blog/payment-gateways.jpg
category: E-commerce
tags: [Payments, UPI, E-commerce]
---

Taking payments online in India has never been easier. Customers expect to pay by UPI in a couple of taps, and payment gateways can be added to almost any website. But the choice of gateway and the quality of the integration decide how many orders actually complete, and how much time you spend chasing failed or "pending" payments.

## The payment methods your customers expect

- **UPI:** the most popular way to pay online in India. On mobile, the customer is sent straight to their UPI app (GPay, PhonePe, Paytm, their bank's app); on desktop they scan a QR code.
- **Debit and credit cards:** still important for larger purchases and business customers.
- **Net banking:** preferred by some customers and businesses for big payments.
- **Wallets, EMI and pay later:** useful for higher-value consumer products.
- **International cards:** if you sell outside India, this has to be enabled separately with your gateway.

For subscriptions and recurring payments, **UPI AutoPay** and card or bank **e-mandates** let customers approve repeat debits once.

## Popular payment gateways

Well-known Indian gateways include **Razorpay**, **PayU**, **Cashfree**, **CCAvenue**, **PhonePe Payment Gateway** and **Paytm Payment Gateway**. All support UPI, cards and net banking, and most offer payment links, QR codes, subscriptions and plugins for WooCommerce and other platforms.

When comparing them, look at:

- **Rates per payment method.** Fees differ for UPI, domestic cards, credit cards, net banking and international cards. Compare the rate card against how your customers actually pay.
- **Settlement time.** How quickly the money reaches your bank account. Settlement within one to two working days is common, with faster options at extra cost.
- **Success rates and checkout experience,** especially on mobile.
- **Features you need:** subscriptions, split payments for marketplaces, payment links, international payments, invoices.
- **Support and dashboard:** how easy it is to find a payment, issue a refund or download reports for your accountant.

## What you need to get approved

Gateways must verify every business (KYC). Typically they ask for:

- PAN of the business and the owner or directors
- Business registration and GST details, if registered
- A current bank account in the business's name
- **A live website** with clear product or service details and prices, and pages for **Terms & Conditions, Privacy Policy, Refund & Cancellation Policy, Shipping or Delivery Policy** (where relevant) and **Contact Us** with an address and phone number

Missing policy pages are one of the most common reasons for approval delays, so add them before you apply.

## Integration details that prevent lost orders

This is where many websites go wrong. A professional integration should:

1. **Confirm payments on the server.** Never mark an order as paid just because the customer's browser was sent to a "success" page. The server must verify the payment with the gateway, including checking its signature.
2. **Use webhooks.** Customers close the browser, lose network or switch apps during UPI payments. The gateway's webhook tells your server the final status even when the customer never returns to your site.
3. **Handle "pending" correctly.** UPI payments can take a few minutes to confirm. Show the customer a clear message and update the order automatically when the confirmation arrives.
4. **Avoid double orders.** A payment confirmation can arrive more than once; the system should process it only once.
5. **Reconcile daily.** Match orders against the gateway's settlement reports so nothing is missed.
6. **Never store card numbers.** RBI rules don't allow merchants to store customers' card details. The gateway keeps them securely (as tokens), and your site should never see or log them.
7. **Test everything in test mode** first: success, failure, cancellation, refund and partial refund.

## Hosted checkout or built into your site?

- **Hosted or popup checkout:** the gateway's own payment screen. Quickest to set up, always up to date with new methods, and the gateway handles the security.
- **Custom checkout inside your site:** more control over the look and flow, but more development and testing. Worth it for high-volume stores.

For most small and medium businesses, a well-integrated popup checkout is the best balance.

## No website yet?

You can start taking payments with **payment links** and **QR codes** sent over WhatsApp or email. When orders grow, a website with a proper checkout saves time and looks more professional.

If you need a payment gateway added to your website or app, or an online store built from scratch, see our [payment gateway integration](/services/payment-gateway-integration) and [e-commerce development](/services/ecommerce-development) services, or [contact WPArt](/contact).
