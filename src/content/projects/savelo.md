---
title: 'Savelo — Budget-First Travel Planner'
eyebrow: Backend · 2026
timelineDate: 'May–Nov 2026'
summary: 'Refactored Laravel 13 travel API with 0.02° spatial-grid caching, Cache::lock stampede guards, queued route legs, and 65 Pest tests.'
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

Budget-conscious travelers spend hours gathering places and assembling itineraries under a fixed spend cap. On the backend, uncoordinated external Google Places calls burn quota under concurrent requests, monolithic service classes resist testing, and unconstrained LLM outputs risk invalid price tiers or unverified check-ins.

## Technical Decisions

- **Modular Service Decomposition & Stampede Protection:** Refactored monolithic `PlaceCacheService` and `ItineraryService` into focused collaborators (`GridManager`, `PlaceBatchProcessor`, `PriceTierResolver`, `PromptBuilder`, `BudgetCalculator`, `CheckinManager`). Partitioned cities into `0.02°` spatial-grid cells with 30-day MySQL caching and wrapped fetches in `Cache::lock()` with stale-cache fallback on `LockTimeoutException`.
- **Confidence-Gated Classification & Budget Variants:** `GeminiBatchParser` rejects price/UMKM predictions below a 70% confidence threshold, falling back to deterministic category-based price tiers (`categoryFallbackTier()`). `PromptBuilder` constructs three budget-bounded variants (`hemat` ≤75%, `seimbang` 50–85%, `experience` 80–100%), paired with server-side `BudgetCalculator` snapshots.
- **API Hardening, Queued Legs & Check-In Integrity:** Exposed 23 REST endpoints secured with Sanctum and tiered rate limiters, offloaded distance calculations to queued `FetchItineraryLegsJob`, and verified 100m Haversine check-ins inside `DB::transaction`.

## Outcome & Trade-offs

- **Verified Refactor:** Covered core caching, itinerary, and check-in flows with 65 Pest tests using `Http::preventStrayRequests()` and SQLite math polyfills so no live external calls leak into CI.
- **Trade-offs & Compliance Note:** Caching Google Places details in MySQL for 30 days conserved API quota during development, but production deployment must restrict persisted records to `place_id` and coordinates to comply with Google Places retention policies.
