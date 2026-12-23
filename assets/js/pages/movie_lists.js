const explorer = new TMDBExplorer({
  endpoint: '/movie/popular',
  mockKey: 'movie_popular',
  defaultParams: { page: 1 },
  onRenderVisual: (data, container) => {
    const results = data.results || [];
    const page = data.page || 1;
    const totalPages = data.total_pages || 1;
    const totalResults = data.total_results || 0;

    let cards = results.map(m => {
      const poster = m.poster_path ? `${TMDB_IMAGE_BASE}w342${m.poster_path}` : 'https://placehold.co/342x513/1a1f2e/9ba6be?text=No+Poster';
      const year = (m.release_date || '').slice(0, 4) || 'TBA';
      return `
        <div class="media-card">
          <img src="${poster}" class="card-thumb" alt="${m.title}" />
          <div class="card-body">
            <div class="card-title" title="${m.title}">${m.title}</div>
            <div class="card-sub">
              <span>${year}</span>
              <span class="card-rating">★ ${m.vote_average ? m.vote_average.toFixed(1) : 'NR'}</span>
            </div>
            <div class="card-sub" style="font-size: 11px; color: var(--text-dim);">
              <span>Votes: ${m.vote_count}</span>
              <span>Pop: ${m.popularity ? m.popularity.toFixed(0) : 0}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>List Results (Page ${page} of ${totalPages} - ${totalResults.toLocaleString()} items)</span>
      </div>
      <div class="card-grid">${cards}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const type = document.getElementById('list-type').value;
  const page = document.getElementById('list-page').value || '1';
  const region = document.getElementById('list-region').value.trim();
  explorer.mockKey = `movie_${type}`;
  explorer.execute(`/movie/${type}`, { page, region });
});

explorer.execute();
