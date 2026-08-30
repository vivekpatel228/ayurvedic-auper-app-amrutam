# Performance Architecture & Optimization Strategy

## 1. Overview & Core Benchmarks

The Amrutam application handles large-scale Ayurvedic datasets (5,000 doctors, 20,000 products, 10,000 health records) while maintaining smooth 60 FPS interactions and minimal memory footprints.

---

## 2. Virtualization & Memory Optimization

### A. Synthetic On-Demand Generators vs Heavy In-Memory JSON
- Rather than loading a 30+ MB static JSON file into JavaScript heap memory, records are generated deterministically using a lightweight Seeded Linear Congruential PRNG (`src/mocks/generators/prng.ts`).
- Generates 1,000 mock records in under **4.5 milliseconds**, drastically reducing initialization time and RAM consumption.

### B. List Virtualization
- All list surfaces (`DoctorListScreen`, `ProductCatalogScreen`, `HealthTimelineScreen`) use `FlatList` with optimized virtualization props:
  - `initialNumToRender={10}`
  - `maxToRenderPerBatch={10}`
  - `windowSize={5}`
  - `removeClippedSubviews={Platform.OS === 'android'}`
  - `getItemLayout` for fixed-height components

### C. Pure Components & Memoization
- List items (`DoctorCard`, `ProductCard`, `HealthRecordCard`, `CartItemRow`) are wrapped with `React.memo` to eliminate unnecessary re-renders during search input changes and pagination updates.
- Redux selector computations (e.g. `selectCartTotalsSummary`, `selectGroupedHealthRecords`) use `createSelector` for memoized recomputations.

---

## 3. Real-Time Performance Tracer

The app includes an integrated client-side Performance Tracer (`src/core/performance/performanceTracker.ts`) measuring:
1. **Screen Render Duration**: Average time from mount to first interactive frame.
2. **Mock API Latency**: API simulation roundtrip time.
3. **Queue Processing Time**: Batch execution duration of offline mutations.

Diagnostic stats can be inspected live in the Developer Panel inside the **Profile & Diagnostics Tab**.
