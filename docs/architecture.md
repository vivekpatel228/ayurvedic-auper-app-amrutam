# Amrutam Ayurvedic Super App - Architecture Documentation

## 1. System Overview

Amrutam is an offline-first, high-performance React Native (Expo) Super App designed to deliver authentic Ayurvedic healthcare and wellness services. The architecture is engineered around three primary core modules:
1. **Consultation Module**: Finding, filtering, and booking consultations with over 5,000 verified Ayurvedic Vaidyas across 8 classical specialties.
2. **Shop Module**: Browsing, filtering, sorting, and purchasing over 20,000 authentic Ayurvedic formulations, herbs, and classical remedies with persistent offline cart and wishlist.
3. **Health Records Module**: Visualizing a timeline of 10,000 clinical records, lab reports, dosha evaluations, and prescriptions with memoized chronological grouping and attachment previews.

---

## 2. High-Level Architectural Diagram

```
+--------------------------------------------------------------------------------+
|                               UI / Presentation Layer                          |
|  +-------------------+  +-------------------+  +-----------------------------+ |
|  |  Consultation UI  |  |      Shop UI      |  |     Health Records UI       | |
|  |  (DoctorList,     |  |  (Catalog, Detail |  |     (Timeline, Detail,      | |
|  |   Detail, Booking)|  |   Cart, Checkout) |  |      Attachment Viewer)     | |
|  +-------------------+  +-------------------+  +-----------------------------+ |
|  +---------------------------------------------------------------------------+ |
|  |             Design System (Colors, Typography, Spacing, Shadows)          | |
|  |                          ZERO EMOJIS - Ionicons & Badges                  | |
|  +---------------------------------------------------------------------------+ |
+--------------------------------------------------------------------------------+
                                       |
+--------------------------------------------------------------------------------+
|                               State Management (Redux)                         |
|  +-------------+  +-------------+  +-------------+  +-----------+  +---------+ |
|  | Auth Slice  |  | Cart Slice  |  | Wishlist    |  | Consult.  |  | Records | |
|  | (User PII)  |  | (Persistent)|  | (Persistent)|  | (Bookings)|  | (Feed)  | |
|  +-------------+  +-------------+  +-------------+  +-----------+  +---------+ |
|  +---------------------------------------------------------------------------+ |
|  |                    Offline Sync Queue Slice & Worker                      | |
|  |          - Enqueue Mutation    - Exponential Backoff    - Conflict Resol. | |
|  +---------------------------------------------------------------------------+ |
+--------------------------------------------------------------------------------+
                                       |
+--------------------------------------------------------------------------------+
|                         Mock Data & API Engine Layer                           |
|  +---------------------------------------------------------------------------+ |
|  |  Deterministic Seeded PRNG Engine (35,000 Records Total)                  | |
|  |  - 5,000 Doctors   - 20,000 Products   - 10,000 Health Records            | |
|  +---------------------------------------------------------------------------+ |
|  |  Mock API Handlers (Multi-field search, pagination, simulated latency)   | |
|  +---------------------------------------------------------------------------+ |
+--------------------------------------------------------------------------------+
                                       |
+--------------------------------------------------------------------------------+
|                         Core Infrastructure Services                           |
|  +----------------------+ +----------------------+ +------------------------+  |
|  |  Network Management  | |  Sanitized Logger    | |  Performance Tracker   |  |
|  |  & Simulation Layer  | |  (PII Masking)       | |  (Render & API Traces) |  |
|  +----------------------+ +----------------------+ +------------------------+  |
|  +----------------------+ +----------------------+ +------------------------+  |
|  |  Storage Abstraction | |  i18n Localization   | |  Feature Flags Engine  |  |
|  |  (AsyncStorage/Secure) | (English & Hindi)    | |  (Dynamic Toggles)     |  |
|  +----------------------+ +----------------------+ +------------------------+  |
+--------------------------------------------------------------------------------+
```

---

## 3. Directory Layout & Layer Responsibilities

```
src/
├── app/
│   ├── navigation/        # Root, Tabs, and Feature Stacks with typed parameters & deep links
│   ├── store/             # Redux Store, root reducer, persist configuration, auth slice
│   └── theme/             # Design tokens (colors, typography, spacing, shadows, ThemeProvider)
├── components/
│   ├── feedback/          # Toast, Skeleton, EmptyState, ErrorState, LoadingIndicator, OfflineBanner
│   ├── layout/            # Header, ScreenContainer
│   └── ui/                # Button, Input, Card, Badge, Tag, Avatar, Divider, Modal, BottomSheet
├── core/
│   ├── config/            # Environment settings and runtime configurations
│   ├── errors/            # AppError classes, ErrorBoundary component
│   ├── featureFlags/      # Feature flags definition and useFeatureFlag hook
│   ├── i18n/              # Localization dictionaries (English, Hindi) and useTranslation hook
│   ├── logging/           # Sanitized logger with automatic PII / medical data masking
│   ├── network/           # NetworkManager and useNetworkStatus hook with simulation modes
│   ├── performance/       # PerformanceTracker measuring render time and API latencies
│   ├── storage/           # Storage abstraction (AsyncStorage & SecureStore)
│   ├── sync/              # Offline Sync Worker, queue state, and background listener
│   └── utils/             # Currency, date, debounce, and id generator utilities
├── features/
│   ├── consultation/      # Doctor cards, slot picker, booking flow, consultation slice
│   ├── shop/              # Product cards, catalog, cart, wishlist, checkout, shop slices
│   ├── health-records/    # Health timeline, record detail, attachments modal, records slice
│   ├── dashboard/         # Super App home dashboard with summary widgets
│   └── profile/           # Settings, Theme switcher, Language switcher, Developer diagnostics
└── mocks/
    ├── datasets/          # Master seed datasets (herbs, brands, specialties, cities, tags)
    ├── generators/        # PRNG seeded deterministic generators (5k docs, 20k prods, 10k recs)
    └── handlers/          # Mock API service layer with search, pagination, and sorting
```

---

## 4. Key Architectural Guarantees

1. **Deterministic PRNG Generation**:
   - Generator functions use linear congruential PRNG algorithms ensuring that Doctor `#42` or Product `#105` always returns the identical attributes across device restarts and test runs without loading giant JSON files into memory.
2. **Zero Emoji Constraint**:
   - The entire visual design uses `@expo/vector-icons` (Ionicons) and tailored typography to maintain an authentic, luxury Ayurvedic health aesthetic.
3. **Type Safety**:
   - Zero `any` policy with TypeScript strict mode enabled across all slices, components, handlers, and navigation routes.
