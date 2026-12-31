---
title: "Privacy Policy — GPS Camera"
seo_title: "Privacy Policy — GPS Camera: Map & Timestamp | CodeFryDev"
description: "Privacy policy for GPS Camera: Map & Timestamp (in.codefrydev.gpscamera). Your photos stay on your phone, with no ads, no trackers, and no developer cloud server."
date: 2026-12-31T00:00:00Z
lastmod: 2026-12-31T00:00:00Z
draft: false
url: "/gps-camera/privacy/"
aliases:
  - "/gps-camera/privacy"
---

**Effective date:** December 31, 2026  
**Developer:** CodeFryDev  
**App package:** `in.codefrydev.gpscamera`  
**Website:** [https://codefrydev.in](https://codefrydev.in)  
**Contact:** [codefrydev@gmail.com](mailto:codefrydev@gmail.com)

---

## Plain-English Summary

- **Your photos stay on your phone.** CodeFryDev does not run a cloud photo server and never uploads your photos or videos.
- **No ads, no trackers, no account required.** There are no advertising SDKs, no analytics SDKs, and no tracking identifiers.
- **Minimal network lookups.** Weather queries round your location to roughly 1 km (two decimal places).
- **Optional personal OneDrive backup.** Only activated if you explicitly connect your own Microsoft account; access is restricted strictly to `Apps/GPS Camera`.

---

## 1. Information Processed

GPS Camera processes the following strictly on your device to provide core camera functionality:

- Photos, videos, and optional audio (only when recording video)
- GPS coordinates, altitude, accuracy, and optional manually selected locations
- Compass heading, magnetic field, and barometric pressure sensor readings
- User-entered notes, tags, brand taglines, custom logo images, and saved places
- App preferences stored locally via Android DataStore

## 2. Permissions Used

- **Camera (`CAMERA`):** Required for viewfinder preview, capturing stamped photos/videos, and optional offline QR code scanning.
- **Location (`ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`):** Optional; used for mini-maps, coordinates, altitude, address lookup, and weather on stamps and EXIF metadata.
- **Microphone (`RECORD_AUDIO`):** Requested only when recording video with audio.
- **Storage (`WRITE_EXTERNAL_STORAGE`, Android 9 and older only):** Saves captured media to your device gallery. On Android 10+, scoped MediaStore and the system Photo Picker are used.
- **Internet & Network State (`INTERNET`, `ACCESS_NETWORK_STATE`):** Used for optional map tiles, weather, reverse-geocoded addresses, daily hardware-certificate revocation checks, and user-initiated OneDrive backup.
- **Vibrate (`VIBRATE`):** Subtle haptic shutter feedback.

## 3. Third-Party Services Contacted

When your device is online, it may contact:

- **OpenFreeMap / OpenMapTiles (OpenStreetMap)** and **AWS Mapzen terrain tiles** to render map backgrounds.
- **Open-Meteo (CC BY 4.0)** with coordinates rounded to about 1 km (2 decimals) to fetch current weather.
- **Android Geocoder service** (OS-provided) to convert coordinates into readable street addresses.
- **Google Play Services Fused Location** (when present) for faster GPS fixes.
- **Android Key Attestation Status (`android.googleapis.com`)** once daily to check withdrawn security certificates.
- **Microsoft OneDrive (strictly optional):** If you choose to connect your personal Microsoft account under *Settings → Microsoft OneDrive Backup*, the app uses OAuth 2.0 Authorization Code + PKCE with delegated scope `Files.ReadWrite.AppFolder` so it can only access its own `Apps/GPS Camera` folder. OAuth tokens are encrypted at rest inside Android Keystore (`AES-256-GCM`).

## 4. Shared Files & EXIF Metadata

Stamped photos visually display your chosen details and store standard JPEG EXIF metadata (including GPS coordinates when enabled). Anyone who receives an original file can read its metadata. Messaging apps often compress photos and strip EXIF tags and verification seals.

## 5. Hardware Signing Key & Backups

To verify photo integrity, GPS Camera generates an asymmetric signing key inside Android Keystore. The key contains no personal name or email, though photos taken on the same device can be recognized as sharing that device key. Automatic Android cloud backup is disabled (`allowBackup="false"`).

## 6. Data Retention & Deletion

You remain in full control of your data:

- Delete photos and videos anytime in the built-in Gallery or your phone's gallery app.
- Delete saved places in **Location**.
- Clear cached map and temporary data in **Settings → Clear temporary cache**.
- Disconnect OneDrive anytime in **Settings → Microsoft OneDrive Backup → Disconnect OneDrive** (deletes OAuth tokens from your device).
- Uninstall the app to permanently remove all app preferences, saved places, database entries, and Keystore signing keys.

## 7. Children's Privacy

GPS Camera is a general-purpose utility camera and does not knowingly collect personal information from children.

## 8. Changes & Contact

Updates to this policy will be published with a revised effective date in app updates and on [https://codefrydev.in/gps-camera/privacy/](https://codefrydev.in/gps-camera/privacy/). For privacy questions or deletion requests, email **[codefrydev@gmail.com](mailto:codefrydev@gmail.com)**.

---

See also: [Terms & Conditions](/gps-camera/terms/) · [Data Safety Summary](/gps-camera/data-safety/) · [GPS Camera app page](/projects/gps-camera/)
