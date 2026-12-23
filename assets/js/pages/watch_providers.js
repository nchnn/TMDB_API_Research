const explorer = new TMDBExplorer({
  endpoint: '/watch/providers/movie',
  mockKey: 'watch_providers_movie',
  defaultParams: { watch_region: 'US' },
  onRenderVisual: (data, container) => {
    const results = data.results || [];
    let cards = results.slice(0, 32).map(p => {
      const logo = p.logo_path ? `${TMDB_IMAGE_BASE}w154${p.logo_path}` : 'https://placehold.co/154x154/1a1f2e/9ba6be?text=Logo';
      return `
        <div class="media-card" style="align-items: center; text-align: center; padding: 16px;">
          <img src="${logo}" style="width: 64px; height: 64px; border-radius: var(--radius-md); object-fit: cover;" alt="${p.provider_name}" />
          <div class="card-body" style="padding: 10px 0 0 0;">
            <div class="card-title" style="font-size: 13px;">${p.provider_name}</div>
            <div class="card-sub" style="font-size: 11px; color: var(--text-dim); justify-content: center;">
              <span>Priority: ${p.display_priority}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>Streaming & VOD Platforms (${results.length} providers in region)</span>
      </div>
      <div class="card-grid" style="grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));">${cards}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const reg = document.getElementById('watch-region').value.trim() || 'US';
  explorer.execute('/watch/providers/movie', { watch_region: reg });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('watch-region').value = chip.dataset.reg;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
