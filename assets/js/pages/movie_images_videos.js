const explorer = new TMDBExplorer({
  endpoint: '/movie/550/images',
  mockKey: 'movie_images',
  onRenderVisual: (data, container) => {
    const backdrops = data.backdrops || [];
    const posters = data.posters || [];
    const logos = data.logos || [];

    const backdropItems = backdrops.slice(0, 6).map(b => `
      <div class="media-card" style="grid-column: span 2;">
        <img src="${TMDB_IMAGE_BASE}w780${b.file_path}" style="width: 100%; aspect-ratio: 16/9; object-fit: cover;" alt="Backdrop" />
        <div class="card-body">
          <div class="card-sub">
            <span>${b.width} x ${b.height}</span>
            <span>★ ${b.vote_average ? b.vote_average.toFixed(1) : 0} (${b.vote_count} votes)</span>
          </div>
        </div>
      </div>
    `).join('');

    const posterItems = posters.slice(0, 8).map(p => `
      <div class="media-card">
        <img src="${TMDB_IMAGE_BASE}w342${p.file_path}" class="card-thumb" alt="Poster" />
        <div class="card-body">
          <div class="card-sub">
            <span>${p.width} x ${p.height}</span>
            <span>Lang: ${p.iso_639_1 || 'None'}</span>
          </div>
        </div>
      </div>
    `).join('');

    const logoItems = logos.slice(0, 6).map(l => `
      <div class="media-card" style="padding: 16px; background: rgba(255,255,255,0.03); display: flex; align-items: center; justify-content: center;">
        <img src="${TMDB_IMAGE_BASE}w300${l.file_path}" style="max-width: 100%; max-height: 80px; object-fit: contain;" alt="Logo" />
      </div>
    `).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>High-Res Backdrops (${backdrops.length} total)</span>
      </div>
      <div class="card-grid" style="grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));">${backdropItems || '<p style="color: var(--text-dim);">None found</p>'}</div>

      <div class="section-title" style="margin-top: 32px;">
        <span>Localized Posters (${posters.length} total)</span>
      </div>
      <div class="card-grid">${posterItems || '<p style="color: var(--text-dim);">None found</p>'}</div>

      <div class="section-title" style="margin-top: 32px;">
        <span>Transparent Logos (${logos.length} total)</span>
      </div>
      <div class="card-grid" style="grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));">${logoItems || '<p style="color: var(--text-dim);">None found</p>'}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const query = document.getElementById('movie-id').value.trim() || 'Fight Club';
  const langs = document.getElementById('include-languages').value.trim();
  explorer.resolveId('movie', query, (id) => {
    explorer.execute(`/movie/${id}/images`, { include_image_language: langs });
  });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('movie-id').value = chip.dataset.title;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
