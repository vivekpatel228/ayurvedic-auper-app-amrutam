# Testing Strategy & Quality Gates

## 1. Overview

The Amrutam codebase adheres to comprehensive testing standards spanning 4 levels of test coverage:
1. **Unit Testing**: Business math, financial calculations, PRNG determinism, date parsing/grouping, slice reducers, idempotency generation.
2. **Hook Testing**: Custom hooks (`useDebounce`, `useNetworkStatus`, `useFeatureFlag`, `useSyncQueue`).
3. **Component & UI Testing**: Core primitive components (`Button`, `Badge`, `Tag`, `DoctorCard`, `ProductCard`, `EmptyState`).
4. **End-to-End Flow Simulation**: Full consultation booking with offline interception and auto-sync.

---

## 2. Test Execution Commands

Execute tests using Node 20+:
```bash
export PATH="/home/admi/.nvm/versions/node/v20.20.2/bin:$PATH"

# Run all test suites
npm test

# Run tests with code coverage report
npm run test:coverage

# TypeScript Typecheck (Strict Zero Errors)
npm run typecheck
```

---

## 3. Test Suites Breakdown

| Test Suite | Path | Tested Scenarios |
|---|---|---|
| `currencyUtils.test.ts` | `tests/unit/` | Currency INR formatting, discount % calculations, free delivery threshold (>= ₹500) |
| `dateUtils.test.ts` | `tests/unit/` | ISO date formatting, short date, time 12h conversion, month/year grouping, next 7 days generator |
| `prngAndGenerators.test.ts` | `tests/unit/` | PRNG seed determinism, 5,000 doctors generator, 20,000 products generator, 10,000 health records generator |
| `cartAndWishlistSlice.test.ts` | `tests/unit/` | Cart add, update, remove, stock limit cap, clear, item count selector, wishlist toggle |
| `consultationAndSync.test.ts` | `tests/unit/` | Idempotency key generation, booking add/update/cancel, sync queue enqueue, exponential backoff, retry limit |
| `useDebounce.test.ts` | `tests/hooks/` | Debounce delay timing, fake timers advancement, search input debouncing |
| `useNetworkStatus.test.ts` | `tests/hooks/` | Real and simulated network states (online, offline, slow 3G) |
| `ButtonAndBadge.test.tsx` | `tests/components/` | Button variants, press handlers, disabled state, Badge rendering, Tag press & remove |
| `bookingFlowSimulation.test.ts` | `tests/e2e/` | Doctor list search -> Specialization filter -> Slot selection -> Offline booking queueing -> Network reconnection -> Worker auto-sync |
