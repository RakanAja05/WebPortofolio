---
title: 'E-Ujian UNIB — Campus Online Exam Platform'
eyebrow: Full-Stack · 2026
timelineDate: 'Oct–Dec 2026'
summary: 'Transactional Laravel 12 CBT platform with row-locked attempts, wall-clock autosave, live monitoring, and dual-mode essay grading.'
role: Lead Full-Stack Developer
duration: October–December 2026
status: Production Ready (Live)
statusGroup: live
stack:
  - Laravel 12
  - PHP 8.4
  - PostgreSQL
  - Supabase Pooler
  - FrankenPHP
  - PHPUnit
highlights:
  - Laravel 12
  - PostgreSQL
  - FrankenPHP
  - 74 Feature Tests
repos:
  - label: View Repository
    url: https://github.com/RakanAja05/e-ujian-unib
links:
  repo: https://github.com/RakanAja05/e-ujian-unib
  demo: https://e-ujian-unib.vercel.app/
order: 1
draft: false
publishedAt: 2026-12-06
---

## Problem

University exams at Universitas Bengkulu needed one web platform to reuse question banks across classes without leaking answer keys, losing answers on unstable campus Wi-Fi, or creating duplicate active attempts. Lecturers also faced slow essay grading when forced to review responses one student at a time.

## Technical Decisions

- **Transactional Exam Integrity & Race-Condition Guards:** Starting an attempt wraps `User::lockForUpdate()` inside `DB::transaction`, reinforced by a PostgreSQL partial unique index (`WHERE finished_at IS NULL`) to block duplicate active sessions. Submissions are idempotent, persist via batched `Answer::upsert`, and enforce a 60-second server-side grace period before finalizing autosaved state.
- **Framework-Free Exam Engine:** Built on server-rendered Blade and vanilla JS with zero frontend framework overhead. The client derives countdowns from wall-clock timestamps with `visibilitychange` re-sync, and protects autosave using per-question sequence counters (`saveSeq`), 800 ms essay debounce, and retry handling.
- **Layered Security & Anti-Leak Controls:** Combines Google OAuth with bcrypt-hashed 6-digit email OTP, single-device session locking during active exams, `Question::$hidden` key masking, schedule-gated review unlocking, anti-IDOR ownership checks, and XSS-safe DOM creation (`textContent`) in 3-second live monitoring.
- **Supabase Pooler & Dual-Mode Grading:** Automatically enables `PDO::ATTR_EMULATE_PREPARES` on port `6543` for PgBouncer transaction pooling. Essay grading supports both master-detail (per-student) and cross-class (per-question) views synchronized via `history.replaceState`.

## Outcome & Trade-offs

- **Verified Delivery:** Packaged as a FrankenPHP/Caddy container with 74 PHPUnit feature tests (71 authored) covering duplicate-attempt edge cases, idempotent submission, OTP lockouts, and IDOR isolation, gated by GitHub Actions CI on PHP 8.4.
- **Trade-offs:** Kept inline validation and controller `own()` guards over dedicated FormRequest/Policy classes to move faster across 6 controllers, and chose 3-second polling with an in-flight lock over WebSockets to keep containerized deployment stateless and simple.
