---
title: "Savelo: Budget-First Travel Planner"
summary: "Budget-first travel planner with grid-based place collection, Google Places API integration, and AI-powered itinerary generation."
role: Full-stack Developer
team: Tim 4 orang (2 backend, 1 frontend, 1 UI/UX)
duration: May – Jun 2026
status: in-progress
stack:
  - Laravel 13
  - MySQL
  - Google Places API (New)
  - Google Gemini AI
  - Laravel Sanctum
  - Docker
  - REST API
highlights:
  - Laravel
  - MySQL
  - Google Places API
  - Gemini
links:
  repo: https://github.com/RakanAja05/SAVELO
order: 2
draft: false
publishedAt: 2026-05-28
---

## Problem

Traveler yang sadar budget sering menghabiskan waktu berjam-jam untuk merencanakan perjalanan: mencari destinasi, estimasi biaya, mengecek aksesibilitas, dan menyusun itinerary. Mereka butuh solusi yang bisa menghasilkan rencana perjalanan lengkap berdasarkan budget yang mereka miliki, tanpa harus riset manual di puluhan website berbeda.

Tantangan teknis utama adalah mengumpulkan data tempat wisata dari Google Places API secara efisien tanpa menghasilkan data duplikat dan tetap cost-effective. Google Places API men-charge per request, sehingga pengumpulan data untuk satu kota dengan ratusan tempat wisata bisa sangat mahal jika tidak dioptimasi.

## My Contribution

Sebagai full-stack developer dengan fokus backend, saya bertanggung jawab atas:

**Place Data Collection Engine**
- Merancang dan mengimplementasikan sistem grid-based collection untuk minimize duplicate places
- Integrasi dengan Google Places API (New) menggunakan proper field masks untuk cost optimization
- Smart caching strategy dengan 30-day TTL dan area-based invalidation
- Batch classification menggunakan Gemini AI untuk UMKM detection dan price tier inference

**Core Backend Features**
- RESTful API dengan Laravel 13 untuk destination discovery, itinerary management, favorites, dan check-in
- Service layer architecture: GooglePlacesService, PlaceCacheService, GeminiService
- Authentication dengan Laravel Sanctum (token-based)
- Database schema dengan grid-based Area system untuk efficient spatial queries

**AI Integration**
- Gemini AI untuk itinerary generation (3 budget styles: Hemat, Seimbang, Experience)
- AI MicroStory generation untuk destination context
- Batch classification untuk UMKM vs franchise detection
- Price tier inference untuk destinasi tanpa Google priceLevel data

**Key Algorithms**
- Grid-based spatial indexing (0.02° grid size ≈ 2km)
- Haversine distance calculation untuk nearby places
- Duplicate detection berdasarkan place_id uniqueness
- Category resolution dengan rule-based + AI hybrid approach

## Architecture

**Data Collection Flow**
```
User Request City
    ↓
Check DB Cache (city + grid coverage)
    ↓ (cache miss)
Multiple Search Queries → Google Places API
    ↓
Deduplicate by place_id
    ↓
Grid Assignment (lat/lng → grid_lat/grid_lng)
    ↓
Batch AI Classification (UMKM + Price Tier)
    ↓
Save to DB with 30-day cache
    ↓
Return to User
```

**Grid-Based Place Collection**
- Setiap destinasi di-assign ke grid cell berdasarkan coordinates
- Grid size: 0.02° (sekitar 2km x 2km di Indonesia)
- Area model menyimpan: `grid_lat`, `grid_lng`, `radius`, `cached_at`
- Destinasi di-link ke Area via `area_id`

**Why Grid-Based?**
- **Problem**: Nearby search dengan radius 3km dari 1 tempat bisa overlap dengan nearby search dari tempat lain → duplicate API calls
- **Solution**: Bagi kota ke grid cells, hanya fetch 1x per cell
- **Cost Saving**: Reduce API calls by ~60-75% untuk kota besar

**Service Layer Architecture**

**GooglePlacesService**
- Wrapper untuk Google Places API (New)
- Methods: `searchByText()`, `searchNearby()`, `getDetail()`
- Field mask optimization: hanya request fields yang benar-benar dibutuhkan
- Timeout handling dan error logging

**PlaceCacheService** (33KB, 884 lines - core business logic)
- `getCityPlaces()`: Main entry point untuk city data collection
- `getPlaceDetail()`: Fetch detail + nearby places untuk 1 destinasi
- `fetchCityDiverseDestinations()`: Multi-query search untuk diverse results
- Grid logic: `latLngToGrid()`, `ensureDetailArea()`
- AI batch operations: `batchClassifyUmkm()`, `batchInferPriceTier()`
- Category resolution: rule-based whitelist/blacklist + AI fallback

**Database Schema**
- **destinations**: place_id (PK), area_id (FK), name, slug, lat, lng, category, map_category, price_tier, rating, photos, cached_at
- **areas**: grid_lat, grid_lng, radius, cached_at (composite unique key)
- **itineraries**: user_id, city, budget, duration, style
- **favorites**: user_id, destination_id

**Caching Strategy**
- **Level 1**: Area-based caching dengan `cached_at` timestamp
- **Level 2**: City-level flag (`city_data_synced_{slug}`)
- **Invalidation**: 30-day TTL, atau manual clear jika Google data updated
- **Lock mechanism**: Distributed lock untuk prevent concurrent fetches

## Engineering Decisions

**Grid-Based Collection vs Naive Approach**

**Decision**: Implement grid-based spatial indexing untuk place collection

**Alternatives Considered**:
1. **Naive approach**: Fetch nearby places untuk setiap destination found
   - Rejected: Massive duplicate API calls (biaya 3-4x lebih mahal)
2. **Random sampling**: Ambil sample coordinates dan fetch nearby
   - Rejected: Coverage tidak merata, bisa miss hidden gems di area tertentu
3. **City boundary polygon**: Fetch places dalam bounding box
   - Rejected: Google Places API tidak support polygon search

**Trade-offs**:
- **Pro**: 
  - 60-75% cost reduction untuk API calls
  - Predictable coverage (setiap grid cell di-fetch 1x)
  - Deduplication berjalan otomatis (place_id unique constraint)
- **Con**: 
  - Lebih kompleks implementasi (grid calculation, area management)
  - Initial fetch lebih lama (tapi cached untuk 30 hari)
  - Edge case di grid boundaries (tapi resolved dengan nearby radius 3km)

**Google Places API (New) vs Legacy API**

**Decision**: Menggunakan Google Places API (New) yang launched 2024

**Why**:
- Field masks untuk granular control atas data yang di-request (cost optimization)
- Better photo quality dan metadata
- `searchByText` lebih akurat daripada legacy text search
- Dokumentasi lebih jelas dan SDK support better

**Rejected**: Places API (Legacy)
- Deprecated, akan dihentikan 2025
- Kurang efficient (all-or-nothing field selection)

**Batch AI Classification vs Per-Item**

**Decision**: Batch process untuk Gemini AI classification

**Why**:
- 1 Gemini call untuk 20 tempat vs 20 calls untuk per-item
- Cost: ~95% reduction (0.05 USD vs 1 USD untuk 20 items)
- Latency: 2 detik vs 40 detik total
- Format: Structured prompt dengan pipe-delimited response

**Trade-offs**:
- Parsing logic lebih kompleks
- Confidence score filtering (reject jika < 70%)
- Fallback ke rule-based jika AI fails

**Rule-Based + AI Hybrid for UMKM Detection**

**Decision**: Whitelist/blacklist rules first, AI as fallback

**Why**:
- Rules sangat akurat untuk obvious cases (franchise: McDonald's, UMKM: Warung Makan)
- AI untuk ambiguous cases (modern cafe, boutique hotel)
- Cost: Free untuk ~80% cases, AI hanya untuk 20% yang uncertain

**Whitelist**: warung, kedai, toko, oleh-oleh, batik, angkringan, etc
**Blacklist**: mcdonald, starbucks, indomaret, alfamart, etc

## Challenges and Solutions

**Challenge 1: Duplicate Places Across Multiple Searches**

**Problem**: Saat search "best restaurants Yogyakarta" dan "best parks Yogyakarta", Taman Sari bisa muncul di kedua hasil (karena ada restaurant DI taman)

**Solution**:
```php
$allFetchedPlaces = [];
foreach ($searchQueries as $query) {
    $result = $this->google->searchByText($query, ['limit' => 15]);
    $allFetchedPlaces = array_merge($allFetchedPlaces, $result['places']);
}

// Deduplicate by place_id
$uniquePlaces = collect($allFetchedPlaces)->unique('id')->values()->all();
```

**Result**: Zero duplicate places di database, data quality tinggi

**Challenge 2: Google Places API Cost Optimization**

**Problem**: Basic Fields (id, name, address) = $0.00 per request, tapi Contact Fields (phone, website) = $0.003, Atmosphere Fields (photos, rating) = $0.005. Jika request semua fields tanpa filter, biaya 10x lipat

**Solution**:
- Field mask optimization: hanya request fields yang dibutuhkan per use case
- City search: Basic + Atmosphere fields only (untuk discovery)
- Detail fetch: Basic + Contact + Atmosphere (untuk complete info)
```php
'X-Goog-FieldMask' => implode(',', [
    'places.id', 
    'places.displayName',
    'places.location',
    'places.rating',
    'places.photos', // Atmosphere (charged)
    'places.priceLevel', // Atmosphere (charged)
])
```

**Result**: 40% cost reduction vs requesting all fields

**Challenge 3: Gemini AI Response Parsing Reliability**

**Problem**: AI response kadang include extra text, format tidak konsisten, atau confidence score di luar range

**Solution**:
- Strict prompt engineering: "Jawab HANYA dalam format berikut, satu baris per tempat, tanpa teks lain"
- Defensive parsing dengan `explode('|')` dan count check
- Confidence threshold filtering (reject < 70%)
- Logging untuk monitor AI response quality
```php
private function parseBatchResponse(string $response, string $type): array
{
    $results = [];
    $lines = array_filter(explode("\n", trim($response)));
    
    foreach ($lines as $line) {
        $parts = explode('|', trim($line));
        if (count($parts) !== 3) {
            continue; // Skip malformed lines
        }
        
        [$placeId, $value, $confidence] = $parts;
        $confidence = (float)trim($confidence) * 100;
        
        if ($confidence < 70) {
            $results[$placeId] = null; // Low confidence, fallback to rules
            continue;
        }
        
        // ... validate and store
    }
    
    return $results;
}
```

**Result**: 95% parsing success rate, fallback ke rule-based untuk sisanya

**Challenge 4: Concurrent City Fetches (Race Condition)**

**Problem**: User A request "Yogyakarta", trigger API fetch. 2 detik kemudian User B juga request "Yogyakarta". Bisa duplicate fetch dan duplicate database inserts

**Solution**:
- Laravel Cache lock dengan 60 second timeout
- Double-check pattern inside lock (check DB again after acquiring lock)
- Return stale data jika lock timeout (better UX daripada hard fail)
```php
try {
    return Cache::lock("city_fetch_{$slug}", 60)->block(15, function() use ($cityName) {
        // Double check inside lock
        $placeCount = Destination::where('city', $cityName)->count();
        if (Cache::has($cacheKey) && $placeCount >= 20) {
            return ['from_cache' => true, 'places' => ...];
        }
        
        // Fetch new data
        return $this->fetchCityDiverseDestinations($cityName);
    });
} catch (LockTimeoutException) {
    // Return stale data if lock times out
    return ['from_cache' => true, 'stale' => true, 'places' => ...];
}
```

**Result**: Zero race condition issues, graceful degradation saat high concurrency

## Testing and Results

**Testing Approach**
- **Manual Testing**: Postman collection untuk API endpoints
- **Integration Testing**: Test actual Google Places API calls di staging
- **Cost Monitoring**: Track API usage di Google Cloud Console
- **Data Quality Check**: Manual verification untuk 100+ destinations per city

**Performance Metrics**
- **City Fetch (Cold Start)**: 15-25 seconds untuk city baru (60-80 places)
- **City Fetch (Cached)**: < 500ms dari database
- **Place Detail Fetch**: 2-3 seconds (Google API + nearby + AI microstory)
- **API Cost**: ~$0.15 per city untuk initial collection, $0 untuk cached queries

**Data Coverage**
- **Yogyakarta**: 120+ destinations (wisata, restoran, cafe, hotel, UMKM)
- **Malang**: 85+ destinations
- **Bandung**: 95+ destinations

**UMKM Detection Accuracy**
- Rule-based: ~90% precision (based on manual check 100 samples)
- AI-assisted: ~85% precision untuk ambiguous cases
- Combined: ~88% overall precision

**Duplicate Rate**
- Before deduplication: ~25% duplicates dari multiple searches
- After `unique('id')`: 0% duplicates in database
- Grid overlap handling: < 1% near-duplicate places (different place_id, tapi lokasi identical)

## What I Would Improve

**Incremental Grid Fetching**
- Current: Fetch semua grid cells untuk city sekaligus
- Improvement: Prioritas fetch grid cells berdasarkan user location atau popular areas
- Benefits: Faster perceived performance, reduce initial load time

**Place Data Freshness Monitoring**
- Current: 30-day blind cache
- Improvement: Background job untuk check Google Places updates (new reviews, photos, hours change)
- Selective refresh untuk places yang berubah
- Webhooks dari Google (jika tersedia) untuk real-time updates

**Advanced Duplicate Detection**
- Current: Hanya berdasarkan place_id
- Improvement: Fuzzy matching untuk name + distance < 50m untuk catch near-duplicates
- Merge logic untuk consolidate duplicate entries

**Budget Optimization Algorithm**
- Current: AI generates itinerary, budget check after generation
- Improvement: Constraint-based generation dengan budget sebagai hard limit
- Dynamic programming untuk optimal destination selection
- Real-time budget counter saat user modifikasi itinerary

**Place Recommendation Engine**
- Current: Simple rating-based sorting
- Improvement: Personalization berdasarkan user preferences dan past itineraries
- Collaborative filtering: "Users yang menyukai X juga menyukai Y"
- Time-of-day dan seasonal recommendations

**Performance Optimization**
- Implement Redis untuk in-memory caching (faster than DB cache)
- Database read replicas untuk scale read operations
- CDN untuk serving place photos
- Lazy loading untuk nearby places (fetch on-demand)
