const explorer = new TMDBExplorer({
  endpoint: '/movie/550/recommendations',
  mockKey: 'movie_recommendations',
  onRenderVisual: (data, container) => {
    const results = data.results || [];
    let cards = results.slice(0, 15).map(m => {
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
            <p style="font-size: 11px; color: var(--text-dim); margin-top: 4px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
              ${m.overview || 'No synopsis.'}
            </p>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>Related Movies (${results.length} results returned)</span>
      </div>
      <div class="card-grid">${cards}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const query = document.getElementById('movie-id').value.trim() || 'Fight Club';
  const type = document.getElementById('rec-type').value;
  explorer.mockKey = `movie_${type}`;
  explorer.resolveId('movie', query, (id) => {
    explorer.execute(`/movie/${id}/${type}`);
  });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('movie-id').value = chip.dataset.title;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
