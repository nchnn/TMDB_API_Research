/**
 * TMDB API Research - Shared Explorer Core
 * Provides auth handling, live API fetcher, on-demand mock fixture loader,
 * interactive JSON tree viewer, and dynamic schema analyzer.
 */

const TMDB_CONFIG_FALLBACK = {
  apiBase: 'https://api.themoviedb.org/3',
  imageBase: 'https://image.tmdb.org/t/p',
  defaultApiKey: ''
};

function getTmdbConfig() {
  return window.TMDB_CONFIG || TMDB_CONFIG_FALLBACK;
}

const TMDB_IMAGE_BASE = `${getTmdbConfig().imageBase}/`;

/**
 * Base URL of the per-endpoint mock fixtures in assets/mock/.
 * Derived from this script's own URL so it works from nested pages and file://.
 */
const TMDB_MOCK_BASE = (() => {
  const config = window.TMDB_CONFIG;
  if (config && typeof config.mockBase === 'string' && config.mockBase) {
    return config.mockBase.endsWith('/') ? config.mockBase : `${config.mockBase}/`;
  }
  const script = document.currentScript || document.querySelector('script[src*="explorer-core.js"]');
  if (script && script.src) {
    try {
      return new URL('../mock/', script.src).href;
    } catch (e) { /* fall through to relative default */ }
  }
  return 'assets/mock/';
})();

// One promise per fixture key so each fixture script is injected at most once.
const TMDB_MOCK_LOADERS = new Map();

class TMDBExplorer {
  constructor(options = {}) {
    this.endpoint = options.endpoint || '';
    this.mockKey = options.mockKey || '';
    this.defaultParams = options.defaultParams || {};
    this.onRenderVisual = options.onRenderVisual || null;
    this.currentData = null;

    this.init();
  }

  init() {
    this.bindEvents();
    this.updateStatusBadge();
    this.injectKeyModal();
  }

  getApiKey() {
    const config = window.TMDB_CONFIG;
    if (config && typeof config.getApiKey === 'function') {
      return config.getApiKey();
    }
    const stored = localStorage.getItem('tmdb_api_key');
    if (stored === null) return TMDB_CONFIG_FALLBACK.defaultApiKey;
    return stored.trim();
  }

  setApiKey(key) {
    const config = window.TMDB_CONFIG;
    if (config && typeof config.setApiKey === 'function') {
      config.setApiKey(key);
    } else {
      localStorage.setItem('tmdb_api_key', key && key.trim() ? key.trim() : '');
    }
    this.updateStatusBadge();
  }

  updateStatusBadge() {
    const badge = document.getElementById('api-status-badge');
    if (!badge) return;
    const hasKey = !!this.getApiKey();
    if (hasKey) {
      badge.className = 'badge badge-live';
      badge.innerHTML = '<span class="badge-dot"></span> Live API Mode';
    } else {
      badge.className = 'badge badge-mock';
      badge.innerHTML = '<span class="badge-dot"></span> Simulated Mode (Mock)';
    }
  }

  injectKeyModal() {
    if (document.getElementById('key-modal-overlay')) return;
    const modalHtml = `
      <div id="key-modal-overlay" class="modal-overlay">
        <div class="modal-card">
          <h3 class="modal-title">Configure TMDB API Key</h3>
          <p class="modal-desc">A default TMDB v3 API key is preloaded so every page works in Live API mode out of the box. Paste your own 32-character key to override it, or clear it to fall back to offline simulated mode using bundled sample fixtures. Your override is stored only in this browser's localStorage and is never transmitted anywhere else.</p>
          <div class="input-group">
            <label class="input-label" for="modal-key-input">TMDB API Key (v3 auth)</label>
            <input type="password" id="modal-key-input" class="input-field" placeholder="Paste your 32-character key..." />
          </div>
          <div class="modal-actions">
            <button id="modal-clear-btn" class="btn-secondary" style="color: var(--danger);">Clear Key</button>
            <button id="modal-cancel-btn" class="btn-secondary">Cancel</button>
            <button id="modal-save-btn" class="btn-primary">Save Key</button>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);

    const overlay = document.getElementById('key-modal-overlay');
    const input = document.getElementById('modal-key-input');
    const saveBtn = document.getElementById('modal-save-btn');
    const cancelBtn = document.getElementById('modal-cancel-btn');
    const clearBtn = document.getElementById('modal-clear-btn');

    document.querySelectorAll('.open-key-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        input.value = this.getApiKey();
        overlay.style.display = 'flex';
      });
    });

    cancelBtn.addEventListener('click', () => {
      overlay.style.display = 'none';
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        saveBtn.click();
      }
    });

    saveBtn.addEventListener('click', () => {
      const key = input.value.trim();
      this.setApiKey(key);
      overlay.style.display = 'none';
      alert(key ? 'API Key saved. Live requests are now active.' : 'No API key entered. Staying in offline simulated mode.');
      if (this.endpoint) this.execute();
    });

    clearBtn.addEventListener('click', () => {
      this.setApiKey('');
      input.value = '';
      overlay.style.display = 'none';
      alert('API Key removed. Switched to offline simulated mode.');
      if (this.endpoint) this.execute();
    });
  }

  injectTitleSearchModal() {
    if (document.getElementById('title-search-overlay')) return;

    document.body.insertAdjacentHTML('beforeend', `
      <div id="title-search-overlay" class="modal-overlay">
        <div class="modal-card title-search-card">
          <h3 class="modal-title" id="title-search-heading">Select a Title</h3>
          <p class="modal-desc" id="title-search-desc"></p>
          <div class="title-search-body" id="title-search-body"></div>
          <div class="modal-actions">
            <button type="button" id="title-search-cancel-btn" class="btn-secondary">Cancel</button>
          </div>
        </div>
      </div>
    `);

    const overlay = document.getElementById('title-search-overlay');
    const cancelBtn = document.getElementById('title-search-cancel-btn');
    cancelBtn.addEventListener('click', () => this.hideTitleSearchModal());
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) this.hideTitleSearchModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.style.display === 'flex') {
        this.hideTitleSearchModal();
      }
    });
  }

  showTitleSearchModal(heading, desc, bodyHtml) {
    this.injectTitleSearchModal();
    document.getElementById('title-search-heading').textContent = heading;
    document.getElementById('title-search-desc').textContent = desc;
    document.getElementById('title-search-body').innerHTML = bodyHtml;
    document.getElementById('title-search-overlay').style.display = 'flex';
  }

  hideTitleSearchModal() {
    const overlay = document.getElementById('title-search-overlay');
    if (!overlay) return;
    overlay.style.display = 'none';
    const body = document.getElementById('title-search-body');
    if (body) body.innerHTML = '';
  }

  /**
   * Resolve a user input (numeric TMDB ID or a title/name) into a TMDB ID.
   * - Numeric values are used directly as IDs (offline mock fallback included).
   * - Text values are searched through the matching TMDB /search endpoint.
   * - A single match resolves immediately; multiple matches open a picker modal.
   */
  async resolveId(type, rawValue, onResolved) {
    const raw = String(rawValue || '').trim();
    if (!raw) {
      if (typeof onResolved === 'function') onResolved('');
      return;
    }

    if (/^\d+$/.test(raw)) {
      if (typeof onResolved === 'function') onResolved(parseInt(raw, 10));
      return;
    }

    const labels = { movie: 'movies', tv: 'TV shows', person: 'people', collection: 'collections' };
    const mediaLabel = labels[type] || 'titles';
    const apiKey = this.getApiKey();

    if (!apiKey) {
      this.showTitleSearchModal(
        'API Key Required',
        `Add a TMDB API key (Configure API Key) to search ${mediaLabel} by name, or enter a numeric TMDB ID.`,
        '<div class="state-message" style="padding: 24px;">No API key is configured. You can still use numeric TMDB IDs in offline mock mode.</div>'
      );
      return;
    }

    this.showTitleSearchModal(
      'Searching TMDB...',
      `Looking up "${raw}" in ${mediaLabel}...`,
      '<div class="state-message" style="padding: 24px;"><div class="spinner"></div><p>Fetching search results...</p></div>'
    );

    try {
      const config = getTmdbConfig();
      const adultParam = type === 'collection' ? '' : '&include_adult=false';
      const url = `${config.apiBase}/search/${encodeURIComponent(type)}?api_key=${encodeURIComponent(apiKey)}&query=${encodeURIComponent(raw)}${adultParam}&page=1`;
      const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
      if (!response.ok) {
        throw new Error(`TMDB search returned HTTP ${response.status}`);
      }

      const data = await response.json();
      const results = Array.isArray(data.results) ? data.results : [];

      if (results.length === 0) {
        this.showTitleSearchModal(
          'No Results Found',
          `No ${mediaLabel} matched "${raw}".`,
          '<div class="state-message" style="padding: 24px;">Try a different title, or enter a numeric TMDB ID directly.</div>'
        );
        return;
      }

      if (results.length === 1) {
        this.hideTitleSearchModal();
        if (typeof onResolved === 'function') onResolved(results[0].id);
        return;
      }

      this.renderTitleSearchResults(type, raw, results, onResolved);
    } catch (err) {
      this.showTitleSearchModal(
        'Search Failed',
        `Could not search TMDB for "${raw}".`,
        `<div class="state-message" style="padding: 24px; color: var(--danger); border-color: var(--danger);">${this.escapeHtml(err.message || 'Unknown network error')}</div>`
      );
    }
  }

  renderTitleSearchResults(type, query, results, onResolved) {
    const labels = { movie: 'movies', tv: 'TV shows', person: 'people', collection: 'collections' };
    const mediaLabel = labels[type] || 'titles';

    this.showTitleSearchModal(
      `${results.length} ${mediaLabel} found`,
      `Select the correct result for "${query}" or refine your search.`,
      '<div class="title-search-list" id="title-search-list"></div>'
    );

    const list = document.getElementById('title-search-list');

    results.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'title-search-item';

      const imagePath = item.poster_path || item.profile_path;
      if (imagePath) {
        const img = document.createElement('img');
        img.className = 'title-search-thumb';
        img.src = `${TMDB_IMAGE_BASE}w92${imagePath}`;
        img.alt = item.title || item.name || 'Poster';
        img.loading = 'lazy';
        btn.appendChild(img);
      } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'title-search-thumb title-search-thumb-placeholder';
        placeholder.textContent = 'No image';
        btn.appendChild(placeholder);
      }

      const info = document.createElement('div');
      info.className = 'title-search-info';

      const name = document.createElement('div');
      name.className = 'title-search-name';
      name.textContent = item.title || item.name || item.original_title || item.original_name || 'Untitled';

      const metaParts = [];
      const date = item.release_date || item.first_air_date || '';
      if (date) metaParts.push(date.slice(0, 4));
      if (type === 'person' && item.known_for_department) metaParts.push(item.known_for_department);
      if (type === 'movie' || type === 'tv') metaParts.push(type === 'movie' ? 'Movie' : 'TV Show');
      if (typeof item.vote_average === 'number' && item.vote_average > 0) {
        metaParts.push(`★ ${item.vote_average.toFixed(1)}`);
      }
      if (type === 'collection' && item.id) metaParts.push(`Collection ID ${item.id}`);

      const meta = document.createElement('div');
      meta.className = 'title-search-meta';
      meta.textContent = metaParts.join(' · ') || `TMDB ID ${item.id}`;

      let overviewText = item.overview || '';
      if (type === 'person') {
        const knownFor = (item.known_for || []).map(k => k.title || k.name).filter(Boolean);
        if (knownFor.length) overviewText = `Known for: ${knownFor.join(', ')}`;
      }

      const overview = document.createElement('div');
      overview.className = 'title-search-overview';
      overview.textContent = overviewText || 'No overview available.';

      info.append(name, meta, overview);
      btn.appendChild(info);
      btn.addEventListener('click', () => {
        this.hideTitleSearchModal();
        if (typeof onResolved === 'function') onResolved(item.id);
      });
      list.appendChild(btn);
    });
  }

  bindEvents() {
    // Press Enter inside any control input to trigger the page's query button
    document.querySelectorAll('.control-card input').forEach(input => {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const fetchBtn = document.getElementById('btn-fetch');
          if (fetchBtn) fetchBtn.click();
        }
      });
    });

    // Tab switching
    document.querySelectorAll('.view-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.view-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.view-pane').forEach(p => p.classList.remove('active'));

        tab.classList.add('active');
        const targetId = `pane-${tab.dataset.tab}`;
        const targetPane = document.getElementById(targetId);
        if (targetPane) targetPane.classList.add('active');
      });
    });

    // Copy JSON button
    const copyBtn = document.getElementById('btn-copy-json');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        if (!this.currentData) return;
        navigator.clipboard.writeText(JSON.stringify(this.currentData, null, 2))
          .then(() => {
            const original = copyBtn.textContent;
            copyBtn.textContent = 'Copied!';
            setTimeout(() => { copyBtn.textContent = original; }, 1500);
          })
          .catch(err => alert('Failed to copy: ' + err));
      });
    }

    // Expand/Collapse JSON buttons
    const expandBtn = document.getElementById('btn-expand-json');
    const collapseBtn = document.getElementById('btn-collapse-json');
    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        document.querySelectorAll('.json-collapsible').forEach(el => el.classList.remove('collapsed'));
        document.querySelectorAll('.json-toggle').forEach(el => { el.textContent = '▼'; });
      });
    }
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        document.querySelectorAll('.json-collapsible').forEach(el => el.classList.add('collapsed'));
        document.querySelectorAll('.json-toggle').forEach(el => { el.textContent = '▶'; });
      });
    }
  }

  /**
   * Lazily load a single mock fixture script (assets/mock/<key>.js).
   * Resolves with the fixture object, or null when unavailable.
   */
  loadMock(mockKey) {
    if (!mockKey || !/^[a-z0-9_]+$/.test(mockKey)) return Promise.resolve(null);
    if (window.TMDB_MOCK_DATA && window.TMDB_MOCK_DATA[mockKey]) {
      return Promise.resolve(window.TMDB_MOCK_DATA[mockKey]);
    }
    if (!TMDB_MOCK_LOADERS.has(mockKey)) {
      const promise = new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = `${TMDB_MOCK_BASE}${mockKey}.js`;
        script.async = true;
        script.onload = () => resolve((window.TMDB_MOCK_DATA && window.TMDB_MOCK_DATA[mockKey]) || null);
        script.onerror = () => resolve(null);
        document.head.appendChild(script);
      });
      TMDB_MOCK_LOADERS.set(mockKey, promise);
    }
    return TMDB_MOCK_LOADERS.get(mockKey);
  }

  async execute(customEndpoint = null, customParams = {}) {
    const endpoint = customEndpoint || this.endpoint;
    const params = { ...this.defaultParams, ...customParams };
    const apiKey = this.getApiKey();

    const visualPane = document.getElementById('pane-visual');
    const jsonPane = document.getElementById('pane-json');
    const schemaPane = document.getElementById('pane-schema');

    // Show loading spinner
    if (visualPane) visualPane.innerHTML = '<div class="state-message"><div class="spinner"></div><p>Querying TMDB API...</p></div>';

    let data = null;
    let isLive = false;

    if (apiKey) {
      params['api_key'] = apiKey;
      const queryStr = Object.entries(params)
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
        .join('&');
      const url = `${getTmdbConfig().apiBase}${endpoint}${queryStr ? '?' + queryStr : ''}`;

      try {
        const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
        if (!response.ok) {
          throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
        }
        data = await response.json();
        isLive = true;
      } catch (err) {
        console.warn('Live API request failed, falling back to mock fixture:', err);
        if (visualPane) {
          visualPane.innerHTML = `
            <div class="state-message" style="border-color: var(--danger); color: var(--danger);">
              <strong>Live Request Notice:</strong> ${err.message}<br/>
              <span style="color: var(--text-muted); font-size: 12px; margin-top: 6px; display: inline-block;">
                Displaying cached fixture data instead. Check your API key or network connection.
              </span>
            </div>
          `;
        }
        // Fallback to mock data
        data = await this.loadMock(this.mockKey);
      }
    } else {
      // Offline mock data
      data = await this.loadMock(this.mockKey);
    }

    if (!data) {
      if (visualPane) visualPane.innerHTML = '<div class="state-message">No data available for this query.</div>';
      return;
    }

    this.currentData = data;

    // Render Visual View
    if (this.onRenderVisual && visualPane) {
      try {
        visualPane.innerHTML = '';
        this.onRenderVisual(data, visualPane);
      } catch (e) {
        visualPane.innerHTML = `<div class="state-message" style="color: var(--danger);">Error rendering visual representation: ${e.message}</div>`;
      }
    }

    // Render JSON View
    if (jsonPane) {
      jsonPane.innerHTML = '<div class="json-container">' + this.formatJsonTree(data) + '</div>';
      this.bindJsonCollapsibles(jsonPane);
    }

    // Render Schema View
    if (schemaPane) {
      schemaPane.innerHTML = this.generateSchemaTable(data);
    }
  }

  formatJsonTree(obj, level = 0) {
    if (obj === null) return '<span class="json-null">null</span>';
    if (typeof obj === 'boolean') return `<span class="json-boolean">${obj}</span>`;
    if (typeof obj === 'number') return `<span class="json-number">${obj}</span>`;
    if (typeof obj === 'string') return `<span class="json-string">"${this.escapeHtml(obj)}"</span>`;

    const isArray = Array.isArray(obj);
    const keys = Object.keys(obj);

    if (keys.length === 0) {
      return isArray ? '[]' : '{}';
    }

    const openBracket = isArray ? '[' : '{';
    const closeBracket = isArray ? ']' : '}';

    let html = `<span class="json-toggle">▼</span>${openBracket}<div class="json-collapsible" style="padding-left: 20px;">`;

    keys.forEach((key, idx) => {
      const val = obj[key];
      const isLast = idx === keys.length - 1;
      html += '<div class="json-line">';
      if (!isArray) {
        html += `<span class="json-key">"${this.escapeHtml(key)}"</span>: `;
      }
      html += this.formatJsonTree(val, level + 1);
      if (!isLast) html += ',';
      html += '</div>';
    });

    html += `</div>${closeBracket}`;
    return html;
  }

  bindJsonCollapsibles(container) {
    container.querySelectorAll('.json-toggle').forEach(toggle => {
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const collapsible = toggle.nextElementSibling?.nextElementSibling || toggle.nextElementSibling;
        if (!collapsible || !collapsible.classList.contains('json-collapsible')) return;
        const isCollapsed = collapsible.classList.toggle('collapsed');
        toggle.textContent = isCollapsed ? '▶' : '▼';
        collapsible.style.display = isCollapsed ? 'none' : 'block';
      });
    });
  }

  generateSchemaTable(data) {
    const rows = [];
    this.extractSchemaRows('', data, rows, 0);

    let html = `
      <div class="schema-table-container">
        <table class="schema-table">
          <thead>
            <tr>
              <th style="width: 30%;">Field Path</th>
              <th style="width: 20%;">Inferred Type</th>
              <th style="width: 15%;">Nullable</th>
              <th style="width: 35%;">Sample Value</th>
            </tr>
          </thead>
          <tbody>
    `;

    rows.forEach(r => {
      const nullableBadge = r.nullable
        ? '<span class="schema-nullable nullable-yes">Nullable</span>'
        : '<span class="schema-nullable nullable-no">Required</span>';
      html += `
        <tr>
          <td><span class="schema-field">${this.escapeHtml(r.path)}</span></td>
          <td><span class="schema-type">${this.escapeHtml(r.type)}</span></td>
          <td>${nullableBadge}</td>
          <td><span class="schema-sample">${this.escapeHtml(r.sample)}</span></td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </div>
    `;
    return html;
  }

  extractSchemaRows(prefix, val, rows, depth = 0) {
    if (depth > 5) return;
    if (val === null || val === undefined) {
      rows.push({
        path: prefix || 'root',
        type: 'null',
        nullable: true,
        sample: 'null'
      });
      return;
    }

    if (Array.isArray(val)) {
      const elemType = val.length > 0 ? (typeof val[0]) : 'unknown';
      rows.push({
        path: prefix || 'results[]',
        type: `Array<${elemType}> (length: ${val.length})`,
        nullable: false,
        sample: val.length > 0 ? JSON.stringify(val[0]).slice(0, 75) + '...' : '[]'
      });
      if (val.length > 0 && typeof val[0] === 'object' && val[0] !== null) {
        this.extractSchemaRows(`${prefix}[0]`, val[0], rows, depth + 1);
      }
      return;
    }

    if (typeof val === 'object') {
      Object.entries(val).forEach(([k, v]) => {
        const fieldPath = prefix ? `${prefix}.${k}` : k;
        if (v === null) {
          rows.push({
            path: fieldPath,
            type: 'string | number | null',
            nullable: true,
            sample: 'null'
          });
        } else if (Array.isArray(v)) {
          const itemType = v.length > 0 ? (typeof v[0]) : 'empty';
          rows.push({
            path: fieldPath,
            type: `Array<${itemType}>`,
            nullable: false,
            sample: `[${v.length} items]`
          });
          if (v.length > 0 && typeof v[0] === 'object' && v[0] !== null) {
            this.extractSchemaRows(`${fieldPath}[0]`, v[0], rows, depth + 1);
          }
        } else if (typeof v === 'object') {
          rows.push({
            path: fieldPath,
            type: 'Object',
            nullable: false,
            sample: '{...}'
          });
          this.extractSchemaRows(fieldPath, v, rows, depth + 1);
        } else {
          rows.push({
            path: fieldPath,
            type: typeof v,
            nullable: false,
            sample: String(v).slice(0, 80)
          });
        }
      });
      return;
    }

    rows.push({
      path: prefix || 'value',
      type: typeof val,
      nullable: false,
      sample: String(val).slice(0, 80)
    });
  }

  escapeHtml(str) {
    if (typeof str !== 'string') str = String(str);
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

window.TMDBExplorer = TMDBExplorer;
