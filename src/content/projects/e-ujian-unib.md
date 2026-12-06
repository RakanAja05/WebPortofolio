---
title: 'E-Ujian UNIB — Campus Online Exam Platform'
eyebrow: Full-Stack · 2026
timelineDate: 'Oct–Dec 2026'
summary: 'Laravel 12 classroom exam platform with live essay monitoring for real-time hints, randomized KKM remedials, and row-locked attempts.'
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

A lecturer at Universitas Bengkulu needed a classroom web platform for two core workflows: monitoring students' in-progress essay drafts live during practice sessions to provide immediate, targeted hints, and running multiple-choice exams that draw a randomized subset of questions from a larger bank—allowing students scoring below the KKM passing threshold to retake with freshly shuffled questions without losing drafts or leaking answer keys.

## Technical Decisions

- **Randomized Subsets, KKM Remedials & Transactional Integrity:** Starting an attempt wraps `User::lockForUpdate()` inside `DB::transaction`, reinforced by a PostgreSQL partial unique index (`WHERE finished_at IS NULL`) to block duplicate active sessions, and persists the randomized subset (`X` questions from a larger bank) in `attempts.question_ids`. Below-KKM multiple-choice attempts unlock fresh randomized draws while schedules remain open; submissions are idempotent via batched `Answer::upsert` with a 60-second server-side grace period.
- **Live Essay Practice Monitoring & Sequenced Autosave:** Built with server-rendered Blade and vanilla JS. Clients run wall-clock countdowns (`visibilitychange` re-sync) and sequenced autosave (`saveSeq`, 800 ms essay debounce, retry handling), feeding an XSS-safe (`textContent`) 3-second polling view so lecturers can read live essay progress and give immediate hints.
- **Layered Security & Dual-Mode Grading:** Combines Google OAuth with bcrypt-hashed 6-digit email OTP, single-device session locking during active attempts, `Question::$hidden` key masking, schedule-gated review unlocking, and anti-IDOR ownership checks. Post-exam essay grading supports per-student (master-detail) and per-question views synced via `history.replaceState`.
- **Supabase Pooler Compatibility:** Automatically enables `PDO::ATTR_EMULATE_PREPARES` on port `6543` for PgBouncer transaction pooling, backed by composite unique constraints across schedules, enrollments, and answers.

## Outcome & Trade-offs

- **Verified Delivery:** Packaged as a FrankenPHP/Caddy container with 74 PHPUnit feature tests (71 authored) covering duplicate-attempt edge cases, randomized subsets, KKM remedials, OTP lockouts, and IDOR isolation, gated by GitHub Actions CI on PHP 8.4.
- **Trade-offs:** Kept inline validation and controller `own()` guards over separate FormRequest/Policy classes across 6 controllers to ship faster, and chose 3-second polling with an in-flight lock over WebSockets to keep containerized deployment stateless and simple.
