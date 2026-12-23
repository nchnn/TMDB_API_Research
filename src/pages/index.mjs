/**
 * Page registry for the endpoint explorer pages.
 *
 * Each entry drives scripts/build-pages.mjs, which wraps the shared shell
 * (src/templates/page.html) around:
 *   - the control card fragment at src/pages/<slug>.controls.html
 *   - the page behavior script at assets/js/pages/<slug>.js
 *
 * After editing any of these, regenerate the HTML pages with:
 *   node scripts/build-pages.mjs
 */
export default [
  {
    "slug": "discover_movies",
    "path": "discover/discover_movies.html",
    "title": "Discover Movies",
    "breadcrumb": "Discover / Discover Movies",
    "heading": "Discover Movies",
    "endpointUrl": "https://api.themoviedb.org/3/discover/movie",
    "description": "Multi-parameter faceted query engine supporting genre intersections, vote thresholds, and sorting.",
    "root": "../"
  },
  {
    "slug": "discover_tv",
    "path": "discover/discover_tv.html",
    "title": "Discover TV Shows",
    "breadcrumb": "Discover / Discover TV Shows",
    "heading": "Discover TV Shows",
    "endpointUrl": "https://api.themoviedb.org/3/discover/tv",
    "description": "Television exploration engine with air date, network, and genre filtering.",
    "root": "../"
  },
  {
    "slug": "movie_credits",
    "path": "movies/movie_credits.html",
    "title": "Movie Credits",
    "breadcrumb": "Movies / Movie Credits",
    "heading": "Movie Credits",
    "endpointUrl": "https://api.themoviedb.org/3/movie/{movie_id}/credits",
    "description": "Inspect cast order, character mappings, crew departments, and production roles.",
    "root": "../"
  },
  {
    "slug": "movie_details",
    "path": "movies/movie_details.html",
    "title": "Movie Details",
    "breadcrumb": "Movies / Movie Details",
    "heading": "Movie Details",
    "endpointUrl": "https://api.themoviedb.org/3/movie/{movie_id}",
    "description": "Retrieve primary details, budget, revenue, status, runtime, and appended relations.",
    "root": "../"
  },
  {
    "slug": "movie_images_videos",
    "path": "movies/movie_images_videos.html",
    "title": "Movie Media (Images & Videos)",
    "breadcrumb": "Movies / Movie Media (Images & Videos)",
    "heading": "Movie Media (Images & Videos)",
    "endpointUrl": "https://api.themoviedb.org/3/movie/{movie_id}/images",
    "description": "Access backdrops, posters, logos, and resolution/aspect ratio telemetry.",
    "root": "../"
  },
  {
    "slug": "movie_lists",
    "path": "movies/movie_lists.html",
    "title": "Movie Lists",
    "breadcrumb": "Movies / Movie Lists",
    "heading": "Movie Lists",
    "endpointUrl": "https://api.themoviedb.org/3/movie/{list_type}",
    "description": "Standard curated collections: popular, now playing, top rated, and upcoming.",
    "root": "../"
  },
  {
    "slug": "movie_recommendations_similar",
    "path": "movies/movie_recommendations_similar.html",
    "title": "Movie Recommendations & Similar",
    "breadcrumb": "Movies / Movie Recommendations & Similar",
    "heading": "Movie Recommendations & Similar",
    "endpointUrl": "https://api.themoviedb.org/3/movie/{movie_id}/recommendations",
    "description": "Explore algorithmic recommendations and keyword-based similar content.",
    "root": "../"
  },
  {
    "slug": "movie_release_keywords",
    "path": "movies/movie_release_keywords.html",
    "title": "Movie Release Dates & Certifications",
    "breadcrumb": "Movies / Movie Release Dates & Certifications",
    "heading": "Movie Release Dates & Certifications",
    "endpointUrl": "https://api.themoviedb.org/3/movie/{movie_id}/release_dates",
    "description": "Global theatrical and digital release schedule with age classifications.",
    "root": "../"
  },
  {
    "slug": "person_credits",
    "path": "people/person_credits.html",
    "title": "Person Credits",
    "breadcrumb": "People / Person Credits",
    "heading": "Person Credits",
    "endpointUrl": "https://api.themoviedb.org/3/person/{person_id}/combined_credits",
    "description": "Comprehensive filmography spanning acting, directing, producing, and crew positions.",
    "root": "../"
  },
  {
    "slug": "person_details",
    "path": "people/person_details.html",
    "title": "Person Details",
    "breadcrumb": "People / Person Details",
    "heading": "Person Details",
    "endpointUrl": "https://api.themoviedb.org/3/person/{person_id}",
    "description": "Biographical history, place of birth, department rankings, and aliases.",
    "root": "../"
  },
  {
    "slug": "person_popular",
    "path": "people/person_popular.html",
    "title": "Popular People",
    "breadcrumb": "People / Popular People",
    "heading": "Popular People",
    "endpointUrl": "https://api.themoviedb.org/3/person/popular",
    "description": "Daily/weekly updated list of trending actors, directors, and industry figures.",
    "root": "../"
  },
  {
    "slug": "collections",
    "path": "reference/collections.html",
    "title": "Movie Collections",
    "breadcrumb": "Reference / Movie Collections",
    "heading": "Movie Collections",
    "endpointUrl": "https://api.themoviedb.org/3/collection/{collection_id}",
    "description": "Franchises, sequels, and cinematic universe groupings.",
    "root": "../"
  },
  {
    "slug": "configuration",
    "path": "reference/configuration.html",
    "title": "API Configuration",
    "breadcrumb": "Reference / API Configuration",
    "heading": "API Configuration",
    "endpointUrl": "https://api.themoviedb.org/3/configuration",
    "description": "Official CDN paths, supported poster/backdrop/logo/still dimension specifications, and system change keys.",
    "root": "../"
  },
  {
    "slug": "genres_certifications",
    "path": "reference/genres_certifications.html",
    "title": "Genres & Certifications",
    "breadcrumb": "Reference / Genres & Certifications",
    "heading": "Genres & Certifications",
    "endpointUrl": "https://api.themoviedb.org/3/genre/{media}/list",
    "description": "Official standard genre IDs, localized names, and regulatory content rating classifications.",
    "root": "../"
  },
  {
    "slug": "watch_providers",
    "path": "reference/watch_providers.html",
    "title": "Watch Providers (JustWatch)",
    "breadcrumb": "Reference / Watch Providers (JustWatch)",
    "heading": "Watch Providers (JustWatch)",
    "endpointUrl": "https://api.themoviedb.org/3/watch/providers/movie",
    "description": "OTT subscription services, digital rental storefronts, and purchase options powered by JustWatch.",
    "root": "../"
  },
  {
    "slug": "search_movies",
    "path": "search/search_movies.html",
    "title": "Search Movies",
    "breadcrumb": "Search / Search Movies",
    "heading": "Search Movies",
    "endpointUrl": "https://api.themoviedb.org/3/search/movie",
    "description": "Targeted movie query with release year, region, and adult-content flags.",
    "root": "../"
  },
  {
    "slug": "search_multi",
    "path": "search/search_multi.html",
    "title": "Multi-Search",
    "breadcrumb": "Search / Multi-Search",
    "heading": "Multi-Search",
    "endpointUrl": "https://api.themoviedb.org/3/search/multi",
    "description": "Unified search across Movies, TV series, and People in a single prioritized query.",
    "root": "../"
  },
  {
    "slug": "search_tv",
    "path": "search/search_tv.html",
    "title": "Search TV Shows",
    "breadcrumb": "Search / Search TV Shows",
    "heading": "Search TV Shows",
    "endpointUrl": "https://api.themoviedb.org/3/search/tv",
    "description": "Targeted television series query with first air date filters.",
    "root": "../"
  },
  {
    "slug": "trending",
    "path": "trending/trending.html",
    "title": "Trending Content",
    "breadcrumb": "Trending / Trending Content",
    "heading": "Trending Content",
    "endpointUrl": "https://api.themoviedb.org/3/trending/{media_type}/{time_window}",
    "description": "Real-time viral trajectory of movies, television, and creators across day/week windows.",
    "root": "../"
  },
  {
    "slug": "tv_credits",
    "path": "tv_shows/tv_credits.html",
    "title": "TV Aggregate Credits",
    "breadcrumb": "TV Shows / TV Aggregate Credits",
    "heading": "TV Aggregate Credits",
    "endpointUrl": "https://api.themoviedb.org/3/tv/{series_id}/aggregate_credits",
    "description": "Comprehensive cast and crew credit history with cumulative episode appearances.",
    "root": "../"
  },
  {
    "slug": "tv_details",
    "path": "tv_shows/tv_details.html",
    "title": "TV Show Details",
    "breadcrumb": "TV Shows / TV Show Details",
    "heading": "TV Show Details",
    "endpointUrl": "https://api.themoviedb.org/3/tv/{series_id}",
    "description": "Explore television series metadata, networks, broadcast lifecycle, and seasons overview.",
    "root": "../"
  },
  {
    "slug": "tv_images_videos",
    "path": "tv_shows/tv_images_videos.html",
    "title": "TV Media (Images & Videos)",
    "breadcrumb": "TV Shows / TV Media (Images & Videos)",
    "heading": "TV Media (Images & Videos)",
    "endpointUrl": "https://api.themoviedb.org/3/tv/{series_id}/images",
    "description": "High definition artwork, posters, backdrops, and promotional assets for TV.",
    "root": "../"
  },
  {
    "slug": "tv_lists",
    "path": "tv_shows/tv_lists.html",
    "title": "TV Lists",
    "breadcrumb": "TV Shows / TV Lists",
    "heading": "TV Lists",
    "endpointUrl": "https://api.themoviedb.org/3/tv/{list_type}",
    "description": "Discover broadcast schedules: airing today, current on-air shows, popular, and top rated.",
    "root": "../"
  },
  {
    "slug": "tv_ratings_keywords",
    "path": "tv_shows/tv_ratings_keywords.html",
    "title": "TV Content Ratings",
    "breadcrumb": "TV Shows / TV Content Ratings",
    "heading": "TV Content Ratings",
    "endpointUrl": "https://api.themoviedb.org/3/tv/{series_id}/content_ratings",
    "description": "Parental guidelines and regional television ratings classifications.",
    "root": "../"
  },
  {
    "slug": "tv_seasons_episodes",
    "path": "tv_shows/tv_seasons_episodes.html",
    "title": "TV Seasons & Episodes",
    "breadcrumb": "TV Shows / TV Seasons & Episodes",
    "heading": "TV Seasons & Episodes",
    "endpointUrl": "https://api.themoviedb.org/3/tv/{series_id}/season/{season_number}",
    "description": "Detailed breakdown of season episodes, runtimes, stills, and guest stars.",
    "root": "../"
  }
];
