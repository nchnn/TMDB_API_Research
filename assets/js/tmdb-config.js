/**
 * Shared TMDB configuration used across every page in this codebase.
 *
 * A default v3 API key is bundled so every page works in Live API mode out of
 * the box. Users can still override the key (or clear it to fall back to the
 * offline mock fixtures in assets/mock/) from the "Configure API Key" modal;
 * the override is stored only in this browser's localStorage under
 * "tmdb_api_key".
 */
(function () {
  const API_BASE = 'https://api.themoviedb.org/3';
  const IMAGE_BASE = 'https://image.tmdb.org/t/p';
  const DEFAULT_API_KEY = '7744b3449a0fdb60d628e6804ed02b08';

  window.TMDB_CONFIG = {
    apiBase: API_BASE,
    imageBase: IMAGE_BASE,
    defaultApiKey: DEFAULT_API_KEY,

    hasOverride() {
      return localStorage.getItem('tmdb_api_key') !== null;
    },

    getApiKey() {
      const stored = localStorage.getItem('tmdb_api_key');
      if (stored === null) return DEFAULT_API_KEY;
      return stored.trim();
    },

    setApiKey(key) {
      localStorage.setItem('tmdb_api_key', key && key.trim() ? key.trim() : '');
    }
  };
})();
