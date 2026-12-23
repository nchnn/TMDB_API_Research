const explorer = new TMDBExplorer({
  endpoint: '/trending/movie/day',
  mockKey: 'trending_movie_day',
  onRenderVisual: (data, container) => {
    const results = data.results || [];
    let cards = results.map(item => {
      const isPerson = item.media_type === 'person' || !item.title && item.known_for;
      const imgPath = isPerson ? item.profile_path : item.poster_path;
      const img = imgPath ? `${TMDB_IMAGE_BASE}w342${imgPath}` : 'https://placehold.co/342x513/1a1f2e/9ba6be?text=No+Photo';
      const title = item.title || item.name || 'Untitled';
      const year = (item.release_date || item.first_air_date || '').slice(0, 4);

      return `
        <div class="media-card">
          <img src="${img}" class="card-thumb" alt="${title}" />
          <div class="card-body">
            <div class="card-title" title="${title}">${title}</div>
            <div class="card-sub">
              ${year ? `<span>${year}</span>` : `<span>${item.known_for_department || 'Actor'}</span>`}
              ${item.vote_average ? `<span class="card-rating">★ ${item.vote_average.toFixed(1)}</span>` : ''}
            </div>
            <div class="card-sub" style="font-size: 11px; color: var(--text-dim); margin-top: 4px;">
              <span>Popularity: ${item.popularity.toFixed(0)}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>Trending Media (${results.length} items ranked)</span>
      </div>
      <div class="card-grid">${cards}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const media = document.getElementById('media-type').value;
  const window = document.getElementById('time-window').value;
  explorer.mockKey = `trending_${media}_${window}`;
  explorer.execute(`/trending/${media}/${window}`);
});

explorer.execute();
