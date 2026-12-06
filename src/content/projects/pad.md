---
title: 'PAD2 Lazuardy — Online Tutoring Platform'
eyebrow: Backend · 2025–2026
timelineDate: 'Jul–Dec 2025 · Feb–Jun 2026'
summary: 'Two-semester sole-backend REST API for online tutoring: scheduling/booking workflows, Sanctum auth, Xendit webhooks, and OpenAPI YAML.'
role: Sole Backend Developer
duration: July–December 2025 & February–June 2026 (Two Semesters)
status: Backend Completed (API Ready)
statusGroup: completed-api
stack:
  - Laravel
  - MySQL
  - Laravel Sanctum
  - Xendit
  - Swagger / OpenAPI (YAML)
  - REST API
highlights:
  - Laravel
  - MySQL
  - Sanctum
  - Xendit
repos:
  - label: View Repository
    url: https://github.com/RakanAja05/PAD2_Lazuardy_BE
links:
  repo: https://github.com/RakanAja05/PAD2_Lazuardy_BE
order: 5
draft: false
publishedAt: 2026-06-17
---

## Problem

An online tutoring platform needed a reliable server-side backend to connect students and tutors, coordinate scheduling and booking workflows, enforce role-based access, and verify tuition payments automatically through an external payment gateway. Because client development did not finish alongside the server work, the backend also needed an unambiguous API contract ready for web or mobile consumers.

## Technical Decisions

- **Sole Backend Ownership & Service Layer:** Designed and implemented the full backend using a **Controller → Service → Model** separation paired with a standardized `ResponseDTO` wrapper so validation, HTTP concerns, and business logic stay decoupled.
- **Authentication & Verification:** Built token-based authentication with **Laravel Sanctum** supporting email/password registration, OTP verification, Google OAuth login, and separated guards across student, tutor, and admin roles.
- **Scheduling & Booking Workflows:** Implemented tutor availability and session booking checks inside database transactions (`lockForUpdate()`) to prevent overlapping bookings for the same tutor slot.
- **Xendit Payment & Idempotent Webhooks:** Integrated Xendit invoice creation and callback webhook verification with idempotency checks on `external_id` and database uniqueness constraints to prevent duplicate payment processing, alongside tutor payout tracking.
- **Contract-First Swagger / OpenAPI (YAML):** Authored full **OpenAPI / Swagger YAML** specifications covering request schemas, auth headers, and response payloads so frontend or mobile teams can integrate against a documented contract.

## Outcome & Trade-offs

- **API-Ready Backend Delivery:** The Laravel + MySQL backend and OpenAPI YAML contract were completed and verified via Swagger UI and Postman test flows, while the frontend side remained unfinished at project handoff.
- **Trade-off (Service Layer & Manual YAML):** Maintaining explicit service classes and manual OpenAPI YAML files requires more upfront boilerplate than fat controllers or inline docblocks, but keeps business logic testable without HTTP overhead and preserves a single source of truth for API consumers.
