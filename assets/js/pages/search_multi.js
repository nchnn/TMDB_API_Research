const explorer = new TMDBExplorer({
  endpoint: '/search/multi',
  mockKey: 'search_multi',
  defaultParams: { query: 'Fight Club' },
  onRenderVisual: (data, container) => {
    const results = data.results || [];
    let cards = results.map(item => {
      const isPerson = item.media_type === 'person';
      const imgPath = isPerson ? item.profile_path : item.poster_path;
      const img = imgPath ? `${TMDB_IMAGE_BASE}w342${imgPath}` : 'https://placehold.co/342x513/1a1f2e/9ba6be?text=No+Photo';
      const title = item.title || item.name || 'Untitled';
      const year = (item.release_date || item.first_air_date || '').slice(0, 4);

      let typeColor = '#3b82f6';
      if (item.media_type === 'tv') typeColor = '#10b981';
      if (item.media_type === 'person') typeColor = '#f59e0b';

      return `
        <div class="media-card">
          <img src="${img}" class="card-thumb" alt="${title}" />
          <div class="card-body">
            <div class="card-title" title="${title}">${title}</div>
            <div class="card-sub">
              <span class="genre-tag" style="background: ${typeColor}22; color: ${typeColor}; border-color: ${typeColor}55;">
                ${(item.media_type || 'media').toUpperCase()}
              </span>
              ${year ? `<span>${year}</span>` : ''}
              ${item.vote_average ? `<span class="card-rating">★ ${item.vote_average.toFixed(1)}</span>` : ''}
            </div>
            <p style="font-size: 11px; color: var(--text-dim); margin-top: 4px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
              ${item.overview || (isPerson ? 'Known for: ' + (item.known_for || []).map(k => k.title || k.name).join(', ') : 'No description')}
            </p>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>Multi-Search Results (${data.total_results || 0} matches across Movies, TV, and People)</span>
      </div>
      <div class="card-grid">${cards || '<div class="state-message">No results found for this search.</div>'}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const q = document.getElementById('search-query').value.trim() || 'Inception';
  const page = document.getElementById('search-page').value || '1';
  const adult = document.getElementById('include-adult').value;
  explorer.execute('/search/multi', { query: q, page: page, include_adult: adult });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('search-query').value = chip.dataset.q;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
