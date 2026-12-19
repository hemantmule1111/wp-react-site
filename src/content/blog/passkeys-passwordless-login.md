---
title: 'Passkeys Explained: Passwordless Login for Websites and Apps'
date: 2026-12-16T04:30:00Z
updated: 2026-12-16T04:30:00Z
excerpt: >-
  Passkeys let customers sign in with a fingerprint, face scan or PIN instead
  of a password. How they work, why they stop phishing, and how to add them to
  your website or app.
description: >-
  What passkeys are, how passwordless login works, why it stops phishing, and
  what it takes to add passkeys to a website or mobile app.
image: /images/blog/passkeys.jpg
category: Web Security
tags: [Security, Authentication, Web Apps]
---

Passwords are the weakest part of most websites. People reuse them, forget them and type them into convincing fake login pages. One-time codes by SMS help, but they cost money to send, arrive late and can still be phished.

**Passkeys** are the replacement that Apple, Google, Microsoft and the wider industry have agreed on. Instead of typing a password, your customer unlocks their phone or laptop with a fingerprint, face scan or screen-lock PIN, and they are signed in.

## How passkeys work

Passkeys are built on open standards called **WebAuthn** (from the W3C) and **FIDO2** (from the FIDO Alliance). They use public-key cryptography:

1. When a customer creates a passkey, their device makes a matching pair of keys: a **private key** that never leaves their device or password manager, and a **public key** that your website stores.
2. When they sign in, your website sends a random challenge. The device asks the customer to unlock it (fingerprint, face or PIN), then signs the challenge with the private key.
3. Your website checks the signature with the stored public key. If it matches, the customer is in.

Your server never sees anything secret. Even if your database leaked, an attacker would only get public keys, which are useless for signing in.

## Why passkeys stop phishing

A passkey is tied to your website's domain. A passkey created for `shop.example.com` simply won't work on `shop-example-login.com`, however convincing that fake page looks. The customer can't be tricked into handing it over, because there is nothing to type and nothing to copy.

That is the big difference from passwords and SMS codes, which a customer can be persuaded to type into the wrong site.

## What customers experience

- **Sign-up:** after creating an account, the site offers "Create a passkey". The customer confirms with their fingerprint or face. It takes a few seconds.
- **Sign-in:** they tap the email field and their device suggests the passkey, or they tap "Sign in with a passkey". One fingerprint later, they are logged in.
- **New devices:** passkeys sync through iCloud Keychain, Google Password Manager and password managers such as 1Password and Bitwarden. A customer can also sign in on a computer by scanning a QR code with their phone.

Passkeys work in current versions of Chrome, Safari, Edge and Firefox, and on iPhone, Android, Windows and Mac.

## Benefits for your business

- **Fewer account takeovers.** Phishing and reused-password attacks stop working against passkey accounts.
- **Faster, easier sign-in.** No forgotten passwords and fewer "reset password" emails and support calls.
- **Lower OTP costs.** If you rely on SMS one-time codes, passkeys can replace many of them.
- **Better conversion.** Customers who can sign in with a fingerprint are more likely to complete a purchase or booking.

## How to add passkeys to your site or app

Passkeys don't require a new system. They are added to your existing login:

1. **Server support.** Mature open-source libraries handle the cryptography for most languages, for example SimpleWebAuthn for Node.js, py_webauthn for Python and WebAuthn libraries for PHP and Java. Your server stores each passkey's public key against the user account.
2. **Sign-up and settings screens.** Offer "Create a passkey" after sign-up and in the account settings. Let customers create more than one (phone and laptop) and give each a clear name.
3. **Sign-in screen.** Use "conditional UI" so the browser offers saved passkeys right in the email field's autofill, next to saved passwords.
4. **Mobile apps.** Android and iOS have native passkey support, and a passkey created on your website can also sign in to your app if the app and domain are linked.
5. **Keep a fallback.** Keep email or phone login for customers who haven't created a passkey yet, and plan account recovery carefully, such as verified email plus an extra check.

Start by offering passkeys as an option to existing users. Once most of them have one, you can make it the default.

## Is it worth it for a small business?

If customers log in to your site to buy, book, check orders or use a portal, yes. It removes a whole category of security problems and makes signing in easier at the same time. For a simple brochure website without accounts, there is nothing to log in to and no need.

Our [web application](/services/web-application-development) and [mobile app development](/services/mobile-app-development) teams can add passkey login to your existing system. [Contact WPArt](/contact) to discuss your project.
