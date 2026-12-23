const explorer = new TMDBExplorer({
  endpoint: '/tv/1399',
  mockKey: 'tv_details',
  defaultParams: {
    append_to_response: 'credits,aggregate_credits,videos,images,content_ratings,keywords'
  },
  onRenderVisual: (data, container) => {
    const posterUrl = data.poster_path ? `${TMDB_IMAGE_BASE}w342${data.poster_path}` : '';
    const backdropUrl = data.backdrop_path ? `${TMDB_IMAGE_BASE}w1280${data.backdrop_path}` : '';
    const genres = (data.genres || []).map(g => `<span class="genre-tag">${g.name}</span>`).join(' ');
    const networks = (data.networks || []).map(n => `<span class="genre-tag" style="background: rgba(59,130,246,0.15);">${n.name}</span>`).join(' ');
    const firstAir = (data.first_air_date || '').slice(0, 4) || 'TBA';
    const lastAir = (data.last_air_date || '').slice(0, 4) || 'Present';

    let seasonsRows = (data.seasons || []).map(s => `
      <tr>
        <td><strong>${s.name}</strong></td>
        <td>${s.season_number}</td>
        <td>${s.episode_count} eps</td>
        <td>${s.air_date ? s.air_date.slice(0, 4) : 'TBA'}</td>
        <td>★ ${s.vote_average ? s.vote_average.toFixed(1) : 'NR'}</td>
      </tr>
    `).join('');

    container.innerHTML = `
      <div class="hero-banner" style="background-image: url('${backdropUrl}')">
        <div class="hero-backdrop-overlay"></div>
        <div class="hero-content">
          ${posterUrl ? `<img src="${posterUrl}" class="hero-poster" alt="Poster" />` : ''}
          <div class="hero-details">
            <h2 class="hero-title">${data.name || data.original_name} (${firstAir} - ${lastAir})</h2>
            ${data.tagline ? `<p style="font-style: italic; color: var(--text-muted); font-size: 14px;">"${data.tagline}"</p>` : ''}
            <div class="hero-meta">
              <span>Rating: <strong style="color: #fbbf24;">★ ${data.vote_average ? data.vote_average.toFixed(1) : 'NR'}</strong> (${data.vote_count || 0} votes)</span>
              <span>•</span>
              <span>${data.number_of_seasons} Seasons / ${data.number_of_episodes} Episodes</span>
              <span>•</span>
              <span>Status: ${data.status}</span>
            </div>
            <div class="hero-genres">${genres} ${networks}</div>
            <p class="hero-overview">${data.overview || 'No synopsis provided.'}</p>
            <div class="meta-grid">
              <div class="meta-item">
                <div class="meta-label">Original Network</div>
                <div class="meta-value">${(data.networks && data.networks[0]) ? data.networks[0].name : 'N/A'}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">Type</div>
                <div class="meta-value">${data.type || 'Scripted'}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">In Production</div>
                <div class="meta-value">${data.in_production ? 'Yes' : 'No'}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">Original Language</div>
                <div class="meta-value">${(data.original_language || '').toUpperCase()}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="section-title">
        <span>Seasons Catalog (${(data.seasons || []).length} seasons)</span>
      </div>
      <div class="schema-table-container">
        <table class="schema-table">
          <thead>
            <tr>
              <th>Season Title</th>
              <th>Season #</th>
              <th>Episodes</th>
              <th>Premiere Year</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>${seasonsRows}</tbody>
        </table>
      </div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const query = document.getElementById('tv-id').value.trim() || 'Game of Thrones';
  const append = document.getElementById('append-to-response').value.trim();
  explorer.resolveId('tv', query, (id) => {
    explorer.execute(`/tv/${id}`, { append_to_response: append });
  });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('tv-id').value = chip.dataset.title;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
