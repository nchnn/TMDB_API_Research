const explorer = new TMDBExplorer({
  endpoint: '/collection/86311',
  mockKey: 'collection',
  onRenderVisual: (data, container) => {
    const posterUrl = data.poster_path ? `${TMDB_IMAGE_BASE}w342${data.poster_path}` : '';
    const backdropUrl = data.backdrop_path ? `${TMDB_IMAGE_BASE}w1280${data.backdrop_path}` : '';
    const parts = data.parts || [];

    let partCards = parts.map(m => {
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
            <p style="font-size: 11px; color: var(--text-dim); margin-top: 4px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
              ${m.overview || 'No synopsis.'}
            </p>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="hero-banner" style="background-image: url('${backdropUrl}')">
        <div class="hero-backdrop-overlay"></div>
        <div class="hero-content">
          ${posterUrl ? `<img src="${posterUrl}" class="hero-poster" alt="Poster" />` : ''}
          <div class="hero-details">
            <h2 class="hero-title">${data.name}</h2>
            <div class="hero-meta">
              <span>Total Movies in Franchise: <strong>${parts.length}</strong></span>
            </div>
            <p class="hero-overview">${data.overview || 'No collection overview available.'}</p>
          </div>
        </div>
      </div>

      <div class="section-title">
        <span>Franchise Installments (${parts.length} movies)</span>
      </div>
      <div class="card-grid">${partCards}</div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const query = document.getElementById('collection-id').value.trim() || 'The Avengers Collection';
  explorer.resolveId('collection', query, (id) => {
    explorer.execute(`/collection/${id}`);
  });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('collection-id').value = chip.dataset.title;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
