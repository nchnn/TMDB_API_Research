const explorer = new TMDBExplorer({
  endpoint: '/discover/tv',
  mockKey: 'discover_tv',
  defaultParams: {
    sort_by: 'popularity.desc',
    with_genres: '10765'
  },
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
              <span>Votes: ${t.vote_count.toLocaleString()}</span>
              <span>Pop: ${t.popularity.toFixed(0)}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>Discovered Shows (Page ${data.page || 1} of ${data.total_pages || 1} - ${data.total_results.toLocaleString()} titles)</span>
      </div>
      <div class="card-grid">${cards}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const sort = document.getElementById('sort-by').value;
  const genres = document.getElementById('with-genres').value.trim();
  const params = { sort_by: sort };
  if (genres) params.with_genres = genres;
  explorer.execute('/discover/tv', params);
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('sort-by').value = chip.dataset.sort;
    document.getElementById('with-genres').value = chip.dataset.genres;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
