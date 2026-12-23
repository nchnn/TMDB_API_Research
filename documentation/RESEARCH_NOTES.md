# TMDB API Research Notes & Architectural Recommendations

Synthesis of API behavior, efficiency patterns, edge cases, and design recommendations for a standalone TMDB API explorer.

---

## 1. Core Architectural Discoveries

### 1.1 The Single-Roundtrip Pattern (`append_to_response`)
- **Problem:** A standard movie details screen requires primary metadata, cast/crew credits, trailers/videos, high-res backdrops, age certifications, external IDs (IMDB), and streaming providers. Querying each endpoint individually requires 7 to 8 sequential or parallel HTTP requests.
- **Solution:** TMDB supports `append_to_response`. A single request:
  `GET /movie/{id}?api_key=KEY&append_to_response=credits,videos,images,release_dates,keywords,external_ids,watch/providers`
  delivers the complete screen dataset in one compact payload.
- **Impact:** Reduces network latency by over 80% on page navigation and avoids unnecessary parallel requests.

### 1.2 TV Aggregate Credits vs Basic Credits
- **Observation:** Calling `GET /tv/{id}/credits` often only reflects the original or first season's billing order. Long-running series (e.g. *Game of Thrones*) have complex multi-year cast rotations.
- **Recommendation:** Always use `GET /tv/{id}/aggregate_credits`. This endpoint returns a `total_episode_count` for each actor and an array of `roles` capturing character title changes across seasons.

### 1.3 Image CDN Performance and Resolution Strategy
- **Trap:** Loading `original` image files into card grids causes slow rendering, excessive bandwidth consumption, and memory pressure.
- **Resolution Matrix:**
  - Card Grids (Posters): `w342` (optimal balance of sharpness on Retina/4K displays and memory footprint: ~40KB per image).
  - Hero Backdrops: `w1280` (smooth gradient blend without pixelation).
  - Cast Avatars: `w185` (circular or rounded-rect badges).
  - Transparent Studio/Network Logos: `w300` (crisp rendering on dark surfaces).

### 1.4 Rate Limiting & Concurrency
- **Status:** TMDB historically enforced a strict 40 requests per 10 seconds limit. While that hard limit was replaced with adaptive capacity-based throttling, bursts exceeding 50 concurrent calls can return `HTTP 429 Too Many Requests`.
- **Implementation Rule:** Wrap shared TMDB fetch requests in a retry helper with exponential backoff that respects the `Retry-After` header.

### 1.5 OTT Watch Providers (JustWatch Integration)
- The `/watch/providers` sub-resource provides localized streaming platforms (Netflix, HBO Max, Disney+, Apple TV).
- **Licensing Constraint:** TMDB terms require displaying the JustWatch attribution logo whenever streaming availability data is rendered.

---

## 2. API Edge Cases & Data Anomalies

1. **Nullable Fields:**
   - `budget` and `revenue` return `0` instead of `null` when financial figures are undisclosed. Code must check `> 0` before formatting currency strings.
   - `overview`, `tagline`, and `poster_path` can be `null` for newly registered indie films or foreign titles. The UI must provide consistent placeholder states.
2. **TV Season 0:**
   - Specials, bonus features, and unaired pilots are grouped into `season_number: 0`. The season selector dropdown should label Season 0 as "Specials" or sort it appropriately.
3. **Pagination Upper Limit:**
   - TMDB enforces a hard ceiling of 500 pages (`page <= 500`) on all search and discover endpoints, regardless of `total_pages` returned. Querying page 501 triggers an `HTTP 422 Unprocessable Entity`.

---

## 3. Recommended Client-Side Caching Layer

To keep the explorer responsive and minimize redundant API calls:

1. **Taxonomy Cache (30-day TTL):**
   - Cache `/genre/movie/list`, `/genre/tv/list`, and `/configuration` in `localStorage` or `IndexedDB`. These datasets change infrequently.
2. **Media Details Cache (24-hour TTL):**
   - Cache full JSON payloads from `/movie/{id}` and `/tv/{id}` keyed by media ID and language.
3. **Image Cache:**
   - Rely on browser HTTP caching and lazy loading for poster/backdrop reuse. Avoid loading `original` assets in grids.

---

## 4. UI Integration Checklist

- [ ] Support `append_to_response` on detail queries.
- [ ] Allow title/name search with numeric TMDB ID fallback on all ID-based pages.
- [ ] Build reusable media cards utilizing `w342` posters and vote badges.
- [ ] Build a hero banner with progressive image loading (low-res placeholder to `w1280`).
- [ ] Add JustWatch attribution when rendering watch providers.
- [ ] Implement graceful offline fallback with cached/mock data.
