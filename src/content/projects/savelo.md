---
title: 'Savelo — Budget-First Travel Planner'
eyebrow: Backend · May 2026
timelineDate: 'May 2026'
summary: '0.02° spatial-grid backend collecting 300+ places with deterministic confidence-score fallbacks for Gemini AI budgets.'
role: Backend Developer
duration: May 2026 (~1 month)
status: Completed (Hackathon Prototype)
statusGroup: prototype
stack:
  - Laravel
  - MySQL
  - Google Places API
  - Gemini AI
  - REST API
highlights:
  - Laravel
  - MySQL
  - Google Places API
  - Gemini AI
repos:
  - label: View Repository
    url: https://github.com/RakanAja05/savelo
links:
  repo: https://github.com/RakanAja05/savelo
order: 4
draft: false
publishedAt: 2026-05-28
---

## Problem

Budget-conscious travelers spend hours gathering places, checking price expectations, and assembling an itinerary within a fixed spend limit. On the engineering side, querying external mapping APIs per place quickly produces duplicate records and burns quota, while asking an LLM to invent prices or itineraries without bounds risks hallucinated budgets and missing place metadata.

## Technical Decisions

- **0.02° Spatial Grid Collection:** Partitioned target city areas into `0.02°` latitude/longitude cells in **Laravel** + **MySQL**, querying Google Places API (New) with explicit `X-Goog-FieldMask` headers and deduplicating results by unique `place_id` across 300+ places.
- **Confidence-Scored AI Inference + Deterministic Fallback:** When places lacked Google `priceLevel` metadata, batched place records were sent to **Gemini AI** to infer UMKM status and price tiers along with a **confidence score per place**. Any item below the confidence threshold is rejected by the backend and assigned a deterministic **midpoint fallback** before budget allocation.
- **Deterministic Budget Allocation:** Itinerary assembly enforces explicit budget ratios (**Hemat 70%**, **Seimbang 85%**, **Experience 100%**) on the server rather than letting the model decide total trip cost unconstrained.

## Outcome & Trade-offs

- **Reliable Hackathon Prototype:** Delivered a working Laravel REST API collecting 300+ points of interest across Indonesian cities with predictable, bounded budget tiers.
- **Caching Trade-off & Production Readiness Note:** To conserve external API quota during the hackathon, place records were cached in MySQL with a 30-day TTL. For production deployment, persistent storage must be restricted strictly to `place_id` and coordinates to comply with Google Places API data-retention policies.
