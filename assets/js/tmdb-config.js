/**
 * Shared TMDB configuration used across every page in this codebase.
 *
 * No API key is bundled with this site. Create a free v3 API key in the TMDB
 * developer dashboard, then paste it into the "Configure API Key" modal on
 * any explorer page. The key is stored only in this browser's localStorage
 * under "tmdb_api_key" and is never transmitted anywhere except TMDB.
 *
 * Without a key every page runs in offline Simulated Mode using the bundled
 * fixtures in assets/mock/.
 */
(function () {
  const API_BASE = 'https://api.themoviedb.org/3';
  const IMAGE_BASE = 'https://image.tmdb.org/t/p';

  window.TMDB_CONFIG = {
    apiBase: API_BASE,
    imageBase: IMAGE_BASE,
    defaultApiKey: '',

    hasOverride() {
      return localStorage.getItem('tmdb_api_key') !== null;
    },

    getApiKey() {
      const stored = localStorage.getItem('tmdb_api_key');
      return stored ? stored.trim() : '';
    },

    setApiKey(key) {
      localStorage.setItem('tmdb_api_key', key && key.trim() ? key.trim() : '');
    }
  };
})();
