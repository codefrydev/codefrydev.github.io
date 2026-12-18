---
title: "How Offline TOTP Two-Factor Authentication Works (And Why Keystore Encryption Matters)"
date: 2026-07-12T00:00:00Z
draft: false
description: "A practical breakdown of TOTP (RFC 6238), QR provisioning, and how offline Keystore encryption protects your 2FA secrets."
postType: "engineering"
categories:
  - Engineering
  - Security
tags:
  - Authenticator
  - TOTP
  - 2FA
  - Security
  - Offline-First
  - Android
params:
  relatedProjects:
    - authenticator
---

## Why Offline 2FA Beats SMS

Two-factor authentication (2FA) adds a second verification step beyond your password. While SMS codes are vulnerable to SIM-swapping and network delays, **Time-Based One-Time Passwords (TOTP)** are generated mathematically on your device—working even in airplane mode.

## How TOTP Works Under the Hood

TOTP (standardized in **RFC 6238**) combines two inputs:
1. **A Shared Secret Key**: Exchanged once when you scan a QR code (`otpauth://totp/...`).
2. **The Current Unix Timestamp**: Divided into fixed 30-second intervals (`floor(unixTime / 30)`).

Both the server and your [Authenticator](/projects/authenticator/) app run the exact same **HMAC** calculation using that secret and time counter, then truncate the output to a 6-digit code. Because both sides share the secret and the clock, no network request is needed to generate a valid code.

## Protecting Secrets at Rest with Android Keystore

Because anyone who extracts your shared TOTP secret can generate future codes, **how the secret is stored on your phone matters just as much as the algorithm**:
- **Android Keystore**: Stores cryptographic keys in a secure container (hardware-backed on modern devices) so raw key material cannot be trivially read out of app storage.
- **Encrypted Backups**: Instead of uploading plaintext secrets to a third-party server, encrypted local backups let you export your vault safely and restore it on a new device.

## Get Started

Download [Authenticator](/projects/authenticator/) on Google Play for offline TOTP codes, QR scanning, Keystore encryption, and encrypted backups.
