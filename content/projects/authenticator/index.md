---
title: "Authenticator"
date: 2026-07-10T00:00:00Z
draft: false
description: "Offline 2FA TOTP codes with Android Keystore encryption, QR scan, and encrypted backups."
projectType: "mobile-app"
storeUrl: "https://play.google.com/store/apps/details?id=in.codefrydev.auth"
storeLabel: "Get on Google Play"
platforms:
  - Android
techStack:
  - Android
  - TOTP (RFC 6238)
  - Android Keystore
categories:
  - Applications
  - Security
tags:
  - Authenticator
  - TOTP
  - 2FA
  - Security
  - Offline-First
  - Android
  - Google Play
---

## Overview

**Authenticator** is a privacy-focused, offline two-factor authentication (2FA) app for Android. It generates Time-Based One-Time Passwords (TOTP) locally on your device without requiring an account or cloud sync.

## Key Features

- **Offline TOTP Generation**: Generates 6-digit verification codes locally with zero internet dependency.
- **Android Keystore Encryption**: Protects your 2FA secrets at rest using hardware-backed Keystore encryption where supported.
- **QR Code Scanning**: Quickly add new accounts by scanning standard `otpauth://` QR codes.
- **Encrypted Backups**: Export and restore your encrypted vault safely when switching devices.
