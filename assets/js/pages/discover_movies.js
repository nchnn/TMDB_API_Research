const explorer = new TMDBExplorer({
  endpoint: '/discover/movie',
  mockKey: 'discover_movie',
  defaultParams: {
    sort_by: 'popularity.desc',
    with_genres: '28,12',
    'vote_count.gte': 1000
  },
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
            <div class="card-sub" style="font-size: 11px; color: var(--text-dim);">
              <span>Votes: ${m.vote_count.toLocaleString()}</span>
              <span>Pop: ${m.popularity.toFixed(0)}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>Discovered Matches (Page ${data.page || 1} of ${data.total_pages || 1} - ${data.total_results.toLocaleString()} matches)</span>
      </div>
      <div class="card-grid">${cards}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const sort = document.getElementById('sort-by').value;
  const genres = document.getElementById('with-genres').value.trim();
  const minVotes = document.getElementById('vote-count-gte').value.trim();
  const params = { sort_by: sort };
  if (genres) params.with_genres = genres;
  if (minVotes) params['vote_count.gte'] = minVotes;
  explorer.execute('/discover/movie', params);
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('sort-by').value = chip.dataset.sort;
    document.getElementById('with-genres').value = chip.dataset.genres;
    document.getElementById('vote-count-gte').value = chip.dataset.votes;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
