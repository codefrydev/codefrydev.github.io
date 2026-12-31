---
title: "Data Safety — GPS Camera"
seo_title: "Data Safety Summary — GPS Camera: Map & Timestamp | CodeFryDev"
description: "Google Play Data Safety summary for GPS Camera: Map & Timestamp (in.codefrydev.gpscamera). Zero ads, zero trackers, and no developer servers."
date: 2026-12-31T00:00:00Z
lastmod: 2026-12-31T00:00:00Z
draft: false
url: "/gps-camera/data-safety/"
---

**App package:** `in.codefrydev.gpscamera`  
**Last updated:** December 31, 2026

This page provides a plain-language summary matching our Google Play **Data safety** declaration for GPS Camera.

## Summary

- **Developer servers:** None. CodeFryDev does not store your photos, videos, locations, or personal information.
- **Encryption in transit:** Yes — all external network requests use HTTPS / TLS.
- **Data deletion:** Users delete all local photos, saved places, settings, and OneDrive tokens directly inside the app or by uninstalling. Optional OneDrive backups live inside your own Microsoft account (`Apps/GPS Camera`).
- **Advertising & analytics SDKs:** None.

## Data Types Breakdown

| Data Type | Collected? | Shared? | Ephemeral? | Required or Optional? | Purpose |
| --- | --- | --- | --- | --- | --- |
| **Location → Approximate location** | Yes | No | Yes *(not stored on dev servers)* | Optional | Map tiles, weather rounded ~1 km, address lookup |
| **Location → Precise location** | Yes | No | Yes *(sent to map/Geocoder only when enabled; saved locally)* | Optional | Live GPS stamp, map snapshot, EXIF metadata |
| **Photos and videos** | Yes *(only if you enable optional OneDrive backup)* | No | No *(stored in your own OneDrive `Apps/GPS Camera` folder)* | Optional | User-initiated cloud backup |
| **Audio** | **No** *(local MP4 recording only; never uploaded)* | No | — | — | — |
| **Personal info / Name / Email** | **No** *(developer receives none; optional OneDrive `/me` is local UI only)* | No | — | — | — |
| **Device IDs / Ad ID** | **No** | No | — | — | — |
| **App activity / Crash logs** | **No** | No | — | — | — |

---

See also: [Privacy Policy](/gps-camera/privacy/) · [Terms & Conditions](/gps-camera/terms/) · [GPS Camera app page](/projects/gps-camera/)
