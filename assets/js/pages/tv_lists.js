const explorer = new TMDBExplorer({
  endpoint: '/tv/airing_today',
  mockKey: 'tv_airing_today',
  defaultParams: { page: 1 },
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
            <div class="card-sub" style="font-size: 11px; color: var(--text-dim);">
              <span>Votes: ${t.vote_count}</span>
              <span>Pop: ${t.popularity ? t.popularity.toFixed(0) : 0}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>TV Shows (Page ${data.page || 1} of ${data.total_pages || 1} - ${data.total_results || 0} total)</span>
      </div>
      <div class="card-grid">${cards}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const type = document.getElementById('tv-list-type').value;
  const page = document.getElementById('tv-page').value || '1';
  explorer.mockKey = `tv_${type}`;
  explorer.execute(`/tv/${type}`, { page });
});

explorer.execute();
