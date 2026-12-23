const explorer = new TMDBExplorer({
  endpoint: '/person/popular',
  mockKey: 'person_popular',
  defaultParams: { page: 1 },
  onRenderVisual: (data, container) => {
    const results = data.results || [];
    let cards = results.map(p => {
      const profile = p.profile_path ? `${TMDB_IMAGE_BASE}w185${p.profile_path}` : 'https://placehold.co/185x278/1a1f2e/9ba6be?text=No+Photo';
      const knownForTitles = (p.known_for || []).map(kf => kf.title || kf.name).filter(Boolean).join(', ');
      return `
        <div class="media-card">
          <img src="${profile}" class="card-thumb" alt="${p.name}" />
          <div class="card-body">
            <div class="card-title">${p.name}</div>
            <div class="card-sub">
              <span>${p.known_for_department || 'Acting'}</span>
              <span class="card-rating">★ ${p.popularity ? p.popularity.toFixed(0) : 0}</span>
            </div>
            <div class="card-sub" style="font-size: 11px; color: var(--text-dim); margin-top: 4px;">
              ${knownForTitles || 'Various productions'}
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>Trending Actors & Filmmakers (Page ${data.page || 1} of ${data.total_pages || 1})</span>
      </div>
      <div class="card-grid">${cards}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const page = document.getElementById('pop-page').value || '1';
  explorer.execute(`/person/popular`, { page });
});

explorer.execute();
