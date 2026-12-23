const explorer = new TMDBExplorer({
  endpoint: '/search/movie',
  mockKey: 'search_movie',
  defaultParams: { query: 'Inception' },
  onRenderVisual: (data, container) => {
    const results = data.results || [];
    let cards = results.map(m => {
      const poster = m.poster_path ? `${TMDB_IMAGE_BASE}w342${m.poster_path}` : 'https://placehold.co/342x513/1a1f2e/9ba6be?text=No+Poster';
      return `
        <div class="media-card">
          <img src="${poster}" class="card-thumb" alt="${m.title}" />
          <div class="card-body">
            <div class="card-title" title="${m.title}">${m.title}</div>
            <div class="card-sub">
              <span>${(m.release_date || '').slice(0, 4)}</span>
              <span class="card-rating">★ ${m.vote_average ? m.vote_average.toFixed(1) : 'NR'}</span>
            </div>
            <p style="font-size: 11px; color: var(--text-dim); margin-top: 4px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
              ${m.overview || 'No synopsis.'}
            </p>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>Movie Matches (${data.total_results || 0} total)</span>
      </div>
      <div class="card-grid">${cards}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const q = document.getElementById('search-query').value.trim() || 'Inception';
  const year = document.getElementById('primary-year').value.trim();
  const page = document.getElementById('search-page').value || '1';
  const params = { query: q, page };
  if (year) params.primary_release_year = year;
  explorer.execute('/search/movie', params);
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('search-query').value = chip.dataset.q;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
