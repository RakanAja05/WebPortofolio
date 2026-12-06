---
title: 'PAD2 Lazuardy — Online Tutoring Platform'
eyebrow: Backend · 2026
timelineDate: 'Mar–Jun 2026'
summary: 'Sole-backend Laravel 12 tutoring API: 77 modular routes, 5-tier SQL Haversine tutor search, Xendit invoices, Sanctum/OAuth, and OpenAPI YAML.'
role: Sole Backend Developer
duration: March–June 2026
status: Backend Completed (API Ready)
statusGroup: completed-api
stack:
  - Laravel 12
  - PHP 8.2
  - MySQL
  - Sanctum
  - Xendit
  - OpenAPI (YAML)
highlights:
  - Laravel 12
  - MySQL
  - Sanctum
  - Xendit
repos:
  - label: View Repository
    url: https://github.com/RakanAja05/PAD2_Lazuardy_BE
links:
  repo: https://github.com/RakanAja05/PAD2_Lazuardy_BE
order: 4
draft: false
publishedAt: 2026-06-17
---

## Problem

An online tutoring platform needed a full server-side API to match students with nearby or online tutors, manage role-gated bookings and payout approvals, and process tuition payments via Xendit—paired with an explicit API contract because frontend development did not complete alongside the backend.

## Technical Decisions

- **Modular 77-Endpoint Architecture & Contract:** Organized 77 REST endpoints across 12 domain route files using a **Controller → Service → Model** pattern and standardized `ResponseDTO` wrappers, protected by `CheckRoleMiddleware` RBAC, 60 req/min rate limiting, and a hand-authored `openapi.yaml` contract.
- **Authentication & Queued OTP:** Implemented **Laravel Sanctum** token auth alongside Google OAuth and queued SHA-256 OTP email verification (`SendOtpMailJob`) across student, tutor, and admin roles.
- **Multi-Stage SQL Haversine Tutor Search:** Built a five-tier progressive fallback query (from strict province-and-radius matching down to `online_only` tutors) ranked by weighted rating and proximity scoring.
- **Transactional Xendit Invoices & Payout Flows:** Integrated Xendit v2 Invoices checkout (`Order`, `OrderItem`, `Payment`) and callback handling with `hash_equals` verification on `x-callback-token` inside `DB::transaction`, plus tutor payout request and admin approve/reject workflows.

## Outcome & Trade-offs

- **API-Ready Delivery:** Completed and manually verified all 77 endpoints via Swagger UI and Postman flows before handoff while the client app remained unfinished.
- **Trade-offs (Testing & Webhook Deduplication):** The repository ships without an automated `tests/` suite, and while the Xendit webhook validates `x-callback-token` and runs inside `DB::transaction`, it does not yet enforce a separate deduplication key for duplicate retry deliveries.
