const explorer = new TMDBExplorer({
  endpoint: '/tv/1399/aggregate_credits',
  mockKey: 'tv_aggregate_credits',
  onRenderVisual: (data, container) => {
    const cast = data.cast || [];
    let castCards = cast.slice(0, 18).map(c => {
      const profile = c.profile_path ? `${TMDB_IMAGE_BASE}w185${c.profile_path}` : 'https://placehold.co/185x278/1a1f2e/9ba6be?text=No+Photo';
      const roleNames = (c.roles || []).map(r => `${r.character} (${r.episode_count} eps)`).join(', ');
      return `
        <div class="media-card">
          <img src="${profile}" class="card-thumb" alt="${c.name}" />
          <div class="card-body">
            <div class="card-title">${c.name}</div>
            <div class="card-sub" style="font-size: 11px; color: var(--accent);">
              ${roleNames || c.character || 'Cast'}
            </div>
            <div class="card-sub" style="font-size: 11px; color: var(--text-dim); margin-top: 4px;">
              <span>Total: ${c.total_episode_count || 0} eps</span>
              <span>Pop: ${c.popularity ? c.popularity.toFixed(1) : 0}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>Series Cast (${cast.length} actors across entire run)</span>
      </div>
      <div class="card-grid">${castCards}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const query = document.getElementById('tv-id').value.trim() || 'Game of Thrones';
  const mode = document.getElementById('credit-mode').value;
  explorer.resolveId('tv', query, (id) => {
    explorer.execute(`/tv/${id}/${mode}`);
  });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('tv-id').value = chip.dataset.title;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
