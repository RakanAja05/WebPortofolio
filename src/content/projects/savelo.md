---
title: 'Savelo — Budget-First Travel Planner'
eyebrow: Backend · 2026
timelineDate: 'May–Nov 2026'
summary: 'Laravel 13 travel API with 4-query city discovery, 0.02° spatial-grid 30-day caching, Cache::lock() stampede guards, and 65 Pest tests.'
role: Backend Engineer
duration: May–November 2026
status: Refactored Backend API (65 Pest Tests)
statusGroup: completed-api
stack:
  - Laravel 13
  - PHP 8.3
  - MySQL
  - Sanctum
  - Pest
  - Gemini AI
highlights:
  - Laravel 13
  - MySQL
  - Sanctum
  - 65 Pest Tests
repos:
  - label: View Repository
    url: https://github.com/RakanAja05/savelo
links:
  repo: https://github.com/RakanAja05/savelo
order: 3
draft: false
publishedAt: 2026-05-28
---

## Problem

Querying Google Places per request burns quota, skews city discovery toward one category, and causes cache stampedes under concurrent traffic. Downstream, missing `priceLevel` fields and unconstrained LLM outputs risk erratic price tiers that break budget-capped itineraries.

## Technical Decisions

- **4-Query Discovery & `0.02°` Spatial Grid:** `PlaceCacheService` runs four `places:searchText` queries (attractions, restaurants, parks, hotels; 15 results each) with a 13-field `X-Goog-FieldMask`, deduplicating by `place_id`. `GridManager` quantizes coordinates into `0.02°` `areas` cells without marking detail freshness on city seed (`ensureCityArea()`); stale detail requests run one 3 km `places:searchNearby` fetch per cell, stamp `areas.cached_at`, and serve repeat nearby lookups via SQL Haversine (`getNearbyFromDb()`).
- **30-Day Cache & Stampede Protection:** City reads require a 30-day `city_data_synced_{slug}` flag plus `>= 20` MySQL rows. Misses acquire a 60s `Cache::lock("city_fetch_{$slug}")` with double-checked locking inside `block()` and stale-cache fallback on `LockTimeoutException`, paired with 30-day `Area::isFresh()` checks.
- **Confidence-Gated Enrichment & Queued Pipeline:** `PlaceBatchProcessor` batches UMKM and missing-`priceLevel` Gemini calls; `GeminiBatchParser` drops `< 70%` confidence scores, falling back to `classifyUmkmByRules()` and `PriceTierResolver::categoryFallbackTier()`. `PromptBuilder` feeds balanced cached tiers into three budget variants (`hemat` ≤75%, `seimbang` 50–85%, `experience` 80–100%), persisted with `BudgetCalculator` and queued `FetchItineraryLegsJob`.

## Outcome & Trade-offs

- **Verified Delivery:** Modular `PlaceCache` and `Itinerary` services are covered by 65 Pest tests using `Http::preventStrayRequests()` and SQLite math polyfills (`acos`, `cos`, `sin`, `radians`) with zero live API calls.
- **Trade-offs & Compliance:** 30-day MySQL caching saved quota in development, but production must retain only `place_id` and coordinates per Google Places policy; `0.02°` cells trade boundary granularity and 30-day staleness for predictable spend.
