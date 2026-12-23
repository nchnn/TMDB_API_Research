const explorer = new TMDBExplorer({
  endpoint: '/tv/1399/season/1',
  mockKey: 'tv_season',
  onRenderVisual: (data, container) => {
    const episodes = data.episodes || [];
    const seasonTitle = data.name || `Season ${data.season_number}`;

    let epCards = episodes.map(ep => {
      const still = ep.still_path ? `${TMDB_IMAGE_BASE}w300${ep.still_path}` : 'https://placehold.co/300x169/1a1f2e/9ba6be?text=No+Still';
      return `
        <div class="media-card" style="display: flex; flex-direction: row; align-items: stretch;">
          <img src="${still}" style="width: 220px; aspect-ratio: 16/9; object-fit: cover; flex-shrink: 0;" alt="Still" />
          <div class="card-body">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div class="card-title">Ep ${ep.episode_number}: ${ep.name}</div>
              <span class="card-rating">★ ${ep.vote_average ? ep.vote_average.toFixed(1) : 'NR'}</span>
            </div>
            <div class="card-sub">
              <span>Air Date: ${ep.air_date || 'TBA'}</span>
              <span>Runtime: ${ep.runtime ? ep.runtime + 'm' : 'N/A'}</span>
            </div>
            <p style="font-size: 12px; color: var(--text-muted); margin-top: 6px;">${ep.overview || 'No episode description.'}</p>
            <div style="font-size: 11px; color: var(--text-dim); margin-top: 6px;">
              Guest Stars: ${(ep.guest_stars || []).slice(0, 4).map(g => g.name).join(', ') || 'None listed'}
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>${seasonTitle} - Episodes (${episodes.length} episodes)</span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 14px;">${epCards}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const query = document.getElementById('tv-id').value.trim() || 'Game of Thrones';
  const s = document.getElementById('season-num').value.trim() || '1';
  explorer.resolveId('tv', query, (id) => {
    explorer.execute(`/tv/${id}/season/${s}`);
  });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('tv-id').value = chip.dataset.title;
    document.getElementById('season-num').value = chip.dataset.s;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
