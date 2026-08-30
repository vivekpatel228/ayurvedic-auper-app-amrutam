# Amrutam - Authentic Ayurvedic Super App

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![React Native](https://img.shields.io/badge/React%20Native-0.74.5-61dafb.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-51.0-black.svg)](https://expo.dev/)
[![Redux Toolkit](https://img.shields.io/badge/Redux%20Toolkit-2.2-764abc.svg)](https://redux-toolkit.js.org/)
[![Offline First](https://img.shields.io/badge/Offline--First-Sync%20Queue-green.svg)](#offline-first-architecture)
[![Zero Emojis](https://img.shields.io/badge/Design-Zero%20Emojis-darkgreen.svg)](#design-system--tokens)

> **Amrutam** is a luxury Ayurvedic Super App engineered in React Native (Expo) designed to deliver holistic healthcare, authentic herbal remedies, and clinical wellness management. Built on an **offline-first architecture**, it handles high-volume datasets (5,000+ Vaidyas, 20,000+ Classical Formulations, 10,000+ Clinical Health Records) with sub-5ms deterministic PRNG generation, smooth 60fps virtualization, and background mutation synchronization.

---

## 1. Key Features & Super App Modules

### A. Ayurvedic Doctor Consultations (5,000+ Verified Vaidyas)
- **Virtualized Catalog**: Instant search and multi-filtering across 8 classical Ayurvedic specialties (*Kayachikitsa, Panchakarma, Shalya Tantra, Shalakya Tantra, Prasuti & Stri Roga, Kaumarbhritya, Agada Tantra, Rasayana & Vajikarana*), cities, languages, ratings, and fee ranges.
- **Interactive Profile & Slot Booking**: Comprehensive Vaidya profiles with clinical qualifications, council registration IDs, clinic addresses, and an interactive 7-day morning/afternoon/evening time slot picker.
- **Offline Booking & Conflict Handling**: Appointments can be booked without internet connectivity; mutations are queued locally and automatically synchronized with exponential backoff retry.
- **Consultation Management**: View active, completed, and pending offline consultations with one-tap cancellation.

### B. Authentic Ayurvedic Remedy Shop (20,000+ Products)
- **Virtualized Product Catalog**: 2-column masonry grid handling 20,000 products with debounced search, category pills, price range, brand filters, and sorting (relevance, price low-to-high, rating, discounts).
- **Product Detail**: High-resolution image galleries, herbal active ingredient breakdowns (e.g. *Ashwagandha, Triphala, Brahmi, Kumkumadi*), therapeutic benefits checklists, classical dosage guidelines, and stock counters.
- **Persistent Cart & Wishlist**: Offline-first shopping cart with stock limits, discount calculations, promo code validation (`AMRUTAM10`, `AMRUTAM20`), and free delivery threshold enforcement (orders >= ₹500).
- **Checkout Flow**: Address selection, payment mode selection (UPI, Card, Net Banking, Cash on Delivery), offline queueing, and instant order tracking receipt.

### C. Clinical Health Records & Medical Timeline (10,000+ Records)
- **Chronological Timeline**: Memoized month/year grouped timeline covering Lab Reports, Ayurvedic Prescriptions, Panchakarma Detoxing, Consultations, and Vaccinations from 2022 to 2026.
- **Vitals & Prakriti Summary**: Live summary card tracking Blood Pressure, Pulse Rate, Body Weight, and Prakriti Dosha Dominance (*Vata, Pitta, Kapha, Tridoshic*).
- **Clinical Details & Attachment Viewer**: Full-screen document preview and simulated download for medical PDF reports and diagnostic scan images.
- **Add Record Modal**: Offline-ready form enabling patients to log records and vitals on demand.

### D. Super App Home Dashboard & User Profile
- **Personalized Home Hub**: Ayurvedic Daily Shloka / Sutra of the Day, upcoming consultation widget, quick action shortcuts, featured remedies carousel, and live offline queue status indicator.
- **Appearance & Localization**: Instant theme toggle (Light / Dark mode) and language switcher (English / Hindi).
- **Developer Diagnostics Panel**:
  - Network state simulation (**Online / Offline / Slow 3G**).
  - Simulated API failure rate adjuster (**0% to 50%**).
  - Sync Queue inspector with manual trigger (**Sync Now**).
  - Client performance metrics monitor (Average render duration, mock API latency).
  - Clear cache and demo reset.

---

## 2. Tech Stack & Architecture

- **Framework**: React Native 0.74.5, Expo SDK 51, TypeScript 5.3 (Strict Mode)
- **State Management**: Redux Toolkit (RTK) with Redux Persist (AsyncStorage for general state, SecureStore fallback for tokens)
- **Navigation**: React Navigation 6 (Native Stack, Bottom Tabs with deep linking support `amrutam://`)
- **Design System**: Zero-emoji botanical Ayurvedic tokens (`@expo/vector-icons`, Inter typography, light/dark themes)
- **Testing**: Jest, `@testing-library/react-native`, `jest-expo`
- **Data Engine**: Seeded Linear Congruential PRNG (35,000 deterministic records in memory)

---

## 3. Directory Layout

```
amrutam/
├── App.tsx                      # Root App component with provider stack & sync listener
├── src/
│   ├── app/
│   │   ├── navigation/          # RootNavigator, BottomTabNavigator, Stack navigators, types, deep links
│   │   └── store/               # Redux store configuration, rootReducer, persisted state
│   ├── components/
│   │   ├── feedback/            # Toast, SkeletonLoader, EmptyState, ErrorState, LoadingIndicator
│   │   ├── layout/              # Header, ScreenContainer
│   │   └── ui/                  # Button, Input, Card, Badge, Tag, Avatar, Divider, BottomSheet
│   ├── core/
│   │   ├── config/              # Runtime environment config & feature flags
│   │   ├── errors/              # Custom AppError classes & ErrorBoundary
│   │   ├── i18n/                # Localization (English & Hindi) dictionaries & hooks
│   │   ├── logging/             # Sanitized logger with PII masking
│   │   ├── network/             # NetworkManager, state listeners, and simulation modes
│   │   ├── performance/         # PerformanceTracker for frame & API latency telemetry
│   │   ├── storage/             # Storage abstraction layer (AsyncStorage / SecureStore)
│   │   ├── sync/                # Offline Sync Worker, queue state slice, exponential backoff
│   │   ├── theme/               # Ayurvedic theme tokens (light/dark colors, typography, shadows)
│   │   └── utils/               # Currency (INR), date formatting, debounce, idempotency generator
│   ├── features/
│   │   ├── consultation/        # Doctor list, doctor detail, slot picker, booking confirmation
│   │   ├── shop/                # Product catalog, product detail, cart, wishlist, checkout
│   │   ├── health-records/      # Health timeline, record detail, attachments modal, vitals card
│   │   ├── dashboard/           # Super App home screen with summary cards & widgets
│   │   └── profile/             # Profile, theme/language toggles, developer diagnostics
│   └── mocks/
│       ├── datasets/            # Master seed arrays (specializations, brands, herbs, cities)
│       ├── generators/          # Deterministic PRNG generators (5k doctors, 20k products, 10k records)
│       └── handlers/            # Mock API engine with search, pagination, and simulated latency
├── tests/
│   ├── unit/                    # Business math, date grouping, PRNG determinism, Redux slices
│   ├── hooks/                   # Custom hooks (useDebounce, useNetworkStatus)
│   ├── components/              # UI components (Button, Badge, Tag)
│   └── e2e/                     # End-to-end booking & offline auto-sync flow simulation
└── docs/
    ├── architecture.md          # Comprehensive architectural layout & data flows
    ├── offline-strategy.md      # Offline queue, idempotency, and conflict resolution strategy
    ├── performance.md           # Virtualization & client-side telemetry benchmarks
    └── testing.md               # Quality assurance standards and test suite breakdown
```

---

## 4. Getting Started & Running Locally

### Prerequisites
- Node.js 18+ (Node 20 / 22 recommended)
- npm or yarn

```bash
# Ensure Node 20+ in environment
export PATH="/home/admi/.nvm/versions/node/v20.20.2/bin:$PATH"

# Install dependencies
npm install

# Start Expo Development Server
npm start
```

### Running Quality Checks & Tests

```bash
# Typecheck TypeScript (Strict Mode)
npm run typecheck

# Run all Jest unit, hook, component, and E2E simulation tests
npm test

# Run tests with coverage
npm run test:coverage
```

---

## 5. Offline Sync Strategy

```
Mutation Triggered (Offline)
         │
         ▼
[Optimistic Local State Update]
         │
         ▼
[Enqueue to Sync Queue with Idempotency Key: `idemp_action_entityId_timestamp`]
         │
         ▼
[Network Connectivity Re-established OR App Resumes Foreground]
         │
         ▼
[SyncWorker processes queue with exponential retry backoff (1s -> 2s -> 4s -> 8s)]
         │
    ┌────┴────┐
    ▼         ▼
[Success]   [Conflict / Expired]
  (Done)      (Local state flagged as 'conflict' with toast notification)
```

---

## 6. Zero Emojis Design Philosophy

To uphold an authentic, clinical, and luxury Ayurvedic healthcare experience:
- **Zero raw emojis** are permitted in headers, navigation tabs, buttons, or toast notifications.
- All visual glyphs utilize `@expo/vector-icons` (`Ionicons`, `MaterialCommunityIcons`, `Feather`) alongside botanical palettes (Deep Forest Greens `#1B4D3E`, Rich Terracotta `#C85A32`, Gold accents `#D4AF37`, and Slate `#334155`).

---

## 7. License

Amrutam Proprietary. All Rights Reserved.
