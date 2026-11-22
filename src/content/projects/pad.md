---
title: "PAD2 Lazuardy: Online Tutoring Platform"
summary: "REST API backend for an online tutoring platform with Sanctum authentication, Xendit payments, and a service-controller architecture."
role: Backend Developer
team: Tim 5 orang (2 backend, 2 frontend, 1 UI/UX)
duration: Mar – Jun 2026
status: live
stack:
  - Laravel 12
  - MySQL
  - Laravel Sanctum
  - Xendit Payment Gateway
  - Google OAuth
  - OpenAPI/Swagger
  - Docker
  - REST API
highlights:
  - Laravel
  - MySQL
  - Sanctum
  - Xendit
links:
  repo: https://github.com/RakanAja05/PAD2_Lazuardy_BE
order: 1
draft: false
publishedAt: 2026-06-17
---

## Problem

Platform bimbingan belajar membutuhkan sistem backend yang dapat menghubungkan siswa dengan tutor secara efisien, menangani pembayaran secara otomatis, dan mengelola jadwal bimbingan. Sistem harus mendukung autentikasi yang aman (email/password dan social login), notifikasi real-time, serta pembayaran yang terintegrasi dengan payment gateway.

Tantangan utama adalah merancang API yang dapat melayani mobile app dan web frontend secara bersamaan, dengan response format yang konsisten, serta memastikan data pembayaran dan jadwal belajar tetap sinkron antara sistem internal dan payment gateway eksternal.

## My Contribution

Sebagai backend developer, saya bertanggung jawab atas:

**API Architecture & Implementation**
- Merancang dan mengimplementasikan 50+ REST API endpoints dengan OpenAPI documentation
- Membangun 28 controller dan 37 service class dengan pemisahan tanggung jawab yang jelas
- Mengimplementasikan authentication flow dengan Laravel Sanctum (login, registration, OTP verification)
- Integrasi Google OAuth untuk social login
- Rate limiting dan middleware protection

**Payment Integration**
- Integrasi lengkap dengan Xendit payment gateway (invoice creation, callback webhook)
- Automatic payout system untuk tutor dengan SalaryPaymentHistory tracking
- Payment verification dan reconciliation logic

**Key Modules**
- Student & Tutor dashboard dengan statistik real-time
- Schedule management system dengan conflict detection
- Review & rating system untuk tutor
- Admin panel untuk verifikasi tutor dan monitoring pembayaran
- Real-time notification system

## Architecture

**API Layer Structure**
```
Controller → Service → Model/External API
         ↓
    ResponseDTO (standardized format)
```

**Controller Layer**
- Menerima HTTP request, validasi input via Form Request
- Memanggil service layer untuk business logic
- Return standardized response via ResponseDTO

**Service Layer**
- 37 service class yang menangani business logic spesifik
- Transaction handling dan database operations
- External API integration (Xendit, Google OAuth, OpenCage Geocoding)
- Data transformation dan aggregation

**Response Layer**
- Standardized response format untuk seluruh endpoint
```json
{
  "status": "success",
  "message": "Operation completed",
  "data": {...}
}
```

**Database Schema**
- 15+ tables dengan relasi kompleks (users, tutors, students, schedules, payments, reviews)
- Polymorphic relationships untuk notifications
- Soft deletes untuk data audit trail

**Authentication Flow**
- Laravel Sanctum untuk token-based auth
- Separate guards untuk student/tutor/admin roles
- OTP verification via SMS gateway
- Google OAuth untuk mobile app

**External Integrations**
- **Xendit**: Payment invoice creation, webhook handling untuk payment status
- **OpenCage**: Geocoding untuk lokasi tutor/student matching
- **Google OAuth**: Social login untuk user convenience

**API Documentation**
- OpenAPI 3.0 specification (66KB yaml file)
- Auto-generated Swagger UI via l5-swagger
- Request/response examples untuk setiap endpoint

## Engineering Decisions

**Why Laravel 12 + Sanctum?**
- Laravel 12 menyediakan Eloquent ORM yang powerful untuk relational data
- Sanctum memberikan token-based authentication yang simpel namun aman untuk API
- Built-in rate limiting dan job queue untuk background tasks
- Alternatif: FastAPI (rejected karena tim lebih familiar dengan PHP ecosystem)

**Service Layer Separation**
- **Decision**: Pisahkan business logic ke service class terpisah dari controller
- **Alternatives considered**: 
  - Fat controller pattern (logic langsung di controller)
  - Repository pattern (tambahan abstraction layer)
- **Trade-off**: Lebih banyak file dan boilerplate, namun:
  - Testability meningkat (service dapat di-unit test tanpa HTTP)
  - Business logic dapat di-reuse antar controller
  - Controller tetap clean dan fokus pada HTTP concerns
  - Memudahkan onboarding developer baru (clear separation of concerns)

**Xendit vs Midtrans**
- **Decision**: Xendit payment gateway
- **Why**: 
  - Disbursement API untuk auto-payout tutor
  - Callback webhook yang reliable
  - Better documentation dan SDK support
- **Rejected**: Midtrans (disbursement feature lebih terbatas)

**OpenAPI Documentation**
- **Decision**: Maintain OpenAPI spec manually + auto-generate Swagger UI
- **Why**: 
  - Single source of truth untuk API contract
  - Frontend dapat mock API sebelum backend selesai
  - Postman collection dapat di-generate dari spec
- **Alternatives**: PHPDoc annotations (rejected karena kurang detail dan sulit di-maintain)

**Docker for Development**
- Dockerfile dan docker-compose untuk consistent development environment
- Nginx + PHP-FPM + MySQL stack
- Memastikan "works on my machine" tidak terjadi

## Challenges and Solutions

**Challenge 1: Xendit Webhook Idempotency**
- **Problem**: Webhook bisa dipanggil multiple times untuk payment yang sama (network retry, dll)
- **Solution**: 
  - Implement idempotency check dengan `external_id` sebagai unique key
  - Database constraint untuk prevent duplicate payment records
  - Log semua webhook calls untuk debugging
- **Result**: Zero duplicate payment issues in production

**Challenge 2: Schedule Conflict Detection**
- **Problem**: Dua siswa bisa book tutor yang sama di waktu yang overlap
- **Solution**:
  - Database-level locking saat create schedule
  - Query untuk check existing schedules dengan time overlap
  - Return clear error message jika conflict terdeteksi
- **Code approach**: 
```php
DB::transaction(function() {
    $conflicts = Schedule::where('tutor_id', $tutorId)
        ->whereBetween('start_time', [$start, $end])
        ->lockForUpdate()
        ->exists();
    
    if ($conflicts) {
        throw new ConflictException('Tutor sudah booked');
    }
    // ... create schedule
});
```

**Challenge 3: OTP Delivery Reliability**
- **Problem**: SMS gateway kadang delay atau gagal kirim
- **Solution**:
  - Retry mechanism dengan exponential backoff
  - OTP valid for 10 minutes (balance security vs UX)
  - Fallback ke email jika SMS fails after 3 retries
  - Admin override untuk manual verification di exceptional cases

**Challenge 4: Dashboard Statistics Performance**
- **Problem**: Query untuk dashboard statistics (total revenue, active students, dll) menjadi slow saat data bertambah
- **Solution**:
  - Eager loading untuk relasi yang sering diakses
  - Database indexing pada kolom yang sering di-query (tutor_id, student_id, status, created_at)
  - Cache statistics yang tidak real-time (total revenue per bulan) dengan TTL 1 hour
  - Background job untuk pre-compute statistics berat

## Testing and Results

**Testing Approach**
- **Postman Collection**: 50+ request untuk manual testing dan demo
- **Local Testing**: PHPUnit tests untuk critical flows (auth, payment callback, schedule conflict)
- **OpenAPI Validation**: Frontend menggunakan OpenAPI spec sebagai contract

**Production Metrics** (Mei - Juni 2026)
- **Total Endpoints**: 50+ REST API endpoints
- **Active Tutors**: 25+ verified tutors
- **Students Served**: 100+ registered students
- **Total Transactions**: 200+ successful payment transactions
- **Uptime**: 99.5% (1 planned maintenance, 0 unplanned downtime)
- **Average API Response Time**: < 200ms untuk read operations, < 500ms untuk writes

**Error Handling**
- Standardized error response format
- Logging untuk semua external API calls (Xendit, Google OAuth)
- Slack notification untuk critical errors (payment failures, auth issues)

## What I Would Improve

**Better Test Coverage**
- Current: Manual testing via Postman + basic PHPUnit
- Ideal: Comprehensive test suite dengan 80%+ coverage (Feature tests, Integration tests untuk external APIs)
- Implement Laravel Pest untuk more expressive test syntax

**Event-Driven Architecture**
- Current: Synchronous operations di service layer
- Improvement: Events & Listeners untuk decoupling (e.g., PaymentSucceeded event → trigger payout job, send notification, update statistics)
- Benefits: Better separation of concerns, easier to add new side-effects

**API Versioning**
- Current: Single version (v1 implicit)
- Improvement: Explicit API versioning (/api/v1/, /api/v2/) untuk backward compatibility saat breaking changes
- Deprecation strategy untuk old endpoints

**Rate Limiting Refinement**
- Current: Global rate limit untuk semua endpoints
- Improvement: Tiered rate limiting berdasarkan endpoint sensitivity (auth endpoints lebih strict, read-only endpoints lebih lenient)
- Per-user rate limiting untuk admin/tutor/student roles

**Database Query Optimization**
- Implement database query monitoring (Laravel Telescope)
- Identify N+1 query problems
- Add missing indexes berdasarkan slow query log

**Monitoring & Observability**
- Implement APM tools (New Relic, Sentry)
- Custom metrics untuk business KPIs (payment success rate, tutor response time)
- Alerting untuk anomaly detection (sudden drop in bookings, payment failures spike)
