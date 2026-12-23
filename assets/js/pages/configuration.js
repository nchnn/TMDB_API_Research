const explorer = new TMDBExplorer({
  endpoint: '/configuration',
  mockKey: 'configuration',
  onRenderVisual: (data, container) => {
    const images = data.images || {};
    const posterSizes = (images.poster_sizes || []).map(s => `<span class="genre-tag">${s}</span>`).join(' ');
    const backdropSizes = (images.backdrop_sizes || []).map(s => `<span class="genre-tag">${s}</span>`).join(' ');
    const profileSizes = (images.profile_sizes || []).map(s => `<span class="genre-tag">${s}</span>`).join(' ');
    const logoSizes = (images.logo_sizes || []).map(s => `<span class="genre-tag">${s}</span>`).join(' ');
    const stillSizes = (images.still_sizes || []).map(s => `<span class="genre-tag">${s}</span>`).join(' ');

    container.innerHTML = `
      <div class="hero-banner" style="background-color: var(--bg-secondary);">
        <div class="hero-content" style="flex-direction: column;">
          <h2 class="hero-title">TMDB CDN & CDN Topology</h2>
          <div class="meta-grid">
            <div class="meta-item">
              <div class="meta-label">Secure Base URL</div>
              <div class="meta-value">${images.secure_base_url || 'https://image.tmdb.org/t/p/'}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Insecure Base URL</div>
              <div class="meta-value">${images.base_url || 'http://image.tmdb.org/t/p/'}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="section-title">
        <span>Standard Media Dimension Tiers</span>
      </div>
      <div class="schema-table-container">
        <table class="schema-table">
          <thead>
            <tr>
              <th style="width: 220px;">Asset Type</th>
              <th>Supported CDN Resolution Widths</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Posters</strong></td>
              <td>${posterSizes}</td>
            </tr>
            <tr>
              <td><strong>Backdrops</strong></td>
              <td>${backdropSizes}</td>
            </tr>
            <tr>
              <td><strong>Profiles (Actors/Crew)</strong></td>
              <td>${profileSizes}</td>
            </tr>
            <tr>
              <td><strong>Logos</strong></td>
              <td>${logoSizes}</td>
            </tr>
            <tr>
              <td><strong>Episode Stills</strong></td>
              <td>${stillSizes}</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  explorer.execute('/configuration');
});

explorer.execute();
