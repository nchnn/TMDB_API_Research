const explorer = new TMDBExplorer({
  endpoint: '/search/tv',
  mockKey: 'search_tv',
  defaultParams: { query: 'Game of Thrones' },
  onRenderVisual: (data, container) => {
    const results = data.results || [];
    let cards = results.map(t => {
      const poster = t.poster_path ? `${TMDB_IMAGE_BASE}w342${t.poster_path}` : 'https://placehold.co/342x513/1a1f2e/9ba6be?text=No+Poster';
      return `
        <div class="media-card">
          <img src="${poster}" class="card-thumb" alt="${t.name}" />
          <div class="card-body">
            <div class="card-title" title="${t.name}">${t.name}</div>
            <div class="card-sub">
              <span>${(t.first_air_date || '').slice(0, 4)}</span>
              <span class="card-rating">★ ${t.vote_average ? t.vote_average.toFixed(1) : 'NR'}</span>
            </div>
            <p style="font-size: 11px; color: var(--text-dim); margin-top: 4px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
              ${t.overview || 'No synopsis.'}
            </p>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>TV Series Matches (${data.total_results || 0} total)</span>
      </div>
      <div class="card-grid">${cards}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const q = document.getElementById('search-query').value.trim() || 'Game of Thrones';
  const year = document.getElementById('first-air-year').value.trim();
  const params = { query: q };
  if (year) params.first_air_date_year = year;
  explorer.execute('/search/tv', params);
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('search-query').value = chip.dataset.q;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
