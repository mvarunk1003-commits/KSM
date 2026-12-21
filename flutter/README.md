# Kolar Sringeri Sri Shankara Math — Flutter Mobile App

Official Flutter mobile application connecting directly to the Kolar Sringeri Sri Shankara Math backend API (`http://15.206.128.103/api`).

## Features
- **Sringeri-Pattern Top Masthead:** Compact mobile app bar with the Math emblem, multilingual title/lineage (`ಕನ್ನಡ`, `English`, `संस्कृतम्`), and Light/Dark theme toggle.
- **Today's Panchangam:** Validated astronomical Panchangam for Kolar, Karnataka (`13.1362° N, 78.1291° E`, IST) showing Date, IST time, Vara, Tithi & Paksha, Nakshatra, Sunrise/Sunset, Rahu Kala, Yamaganda Kala, and Gulika Kala.
- **Home & Important Notices:** Top Seva Booking callout, pinned/priority Important Notices with bottom-sheet details, minimal Heritage Timeline (`1928` – `Present`), and Darshan Timings.
- **Activities & Announcements:** Unified feed with category filter chips (`All`, `Activities`, `Announcements`), search, and responsive detail sheets.
- **Dynamic Seva Booking:** Fetches live Sevas from `/api/sevas`, supports category filtering/search, and submits bookings directly to `/api/donations`.
- **Contact & Office Info:** Direct phone/email launch and devotee inquiry submission (`/api/contact`).

## Setup & Build (with Flutter SDK installed)
```bash
cd flutter
flutter create . --platforms=android,ios
flutter pub get
flutter run
# Release APK:
flutter build apk --release
```
