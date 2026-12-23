const explorer = new TMDBExplorer({
  endpoint: '/movie/550',
  mockKey: 'movie_details',
  defaultParams: {
    append_to_response: 'credits,videos,images,release_dates,keywords,external_ids'
  },
  onRenderVisual: (data, container) => {
    const posterUrl = data.poster_path ? `${TMDB_IMAGE_BASE}w342${data.poster_path}` : '';
    const backdropUrl = data.backdrop_path ? `${TMDB_IMAGE_BASE}w1280${data.backdrop_path}` : '';
    const genres = (data.genres || []).map(g => `<span class="genre-tag">${g.name}</span>`).join(' ');
    const runtime = data.runtime ? `${Math.floor(data.runtime / 60)}h ${data.runtime % 60}m` : 'N/A';
    const budget = data.budget ? '$' + Number(data.budget).toLocaleString() : 'N/A';
    const revenue = data.revenue ? '$' + Number(data.revenue).toLocaleString() : 'N/A';

    container.innerHTML = `
      <div class="hero-banner" style="background-image: url('${backdropUrl}')">
        <div class="hero-backdrop-overlay"></div>
        <div class="hero-content">
          ${posterUrl ? `<img src="${posterUrl}" class="hero-poster" alt="Poster" />` : ''}
          <div class="hero-details">
            <h2 class="hero-title">${data.title || data.original_title} (${(data.release_date || '').slice(0, 4)})</h2>
            ${data.tagline ? `<p style="font-style: italic; color: var(--text-muted); font-size: 14px;">"${data.tagline}"</p>` : ''}
            <div class="hero-meta">
              <span>Rating: <strong style="color: #fbbf24;">★ ${data.vote_average ? data.vote_average.toFixed(1) : 'NR'}</strong> (${data.vote_count || 0} votes)</span>
              <span>•</span>
              <span>Runtime: ${runtime}</span>
              <span>•</span>
              <span>Status: ${data.status}</span>
            </div>
            <div class="hero-genres">${genres}</div>
            <p class="hero-overview">${data.overview || 'No overview available.'}</p>
            <div class="meta-grid">
              <div class="meta-item">
                <div class="meta-label">Budget</div>
                <div class="meta-value">${budget}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">Revenue</div>
                <div class="meta-value">${revenue}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">Original Language</div>
                <div class="meta-value">${(data.original_language || '').toUpperCase()}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">IMDB ID</div>
                <div class="meta-value">${data.imdb_id || 'N/A'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const query = document.getElementById('movie-id').value.trim() || 'Fight Club';
  const append = document.getElementById('append-to-response').value.trim();
  explorer.resolveId('movie', query, (id) => {
    explorer.execute(`/movie/${id}`, { append_to_response: append });
  });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('movie-id').value = chip.dataset.title;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
