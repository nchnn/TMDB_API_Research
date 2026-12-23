const explorer = new TMDBExplorer({
  endpoint: '/person/287',
  mockKey: 'person_details',
  defaultParams: {
    append_to_response: 'movie_credits,tv_credits,combined_credits,images,external_ids'
  },
  onRenderVisual: (data, container) => {
    const photoUrl = data.profile_path ? `${TMDB_IMAGE_BASE}w342${data.profile_path}` : 'https://placehold.co/342x513/1a1f2e/9ba6be?text=No+Photo';
    const birthday = data.birthday || 'Unknown';
    const deathday = data.deathday ? ` (Died: ${data.deathday})` : '';
    const aliases = (data.also_known_as || []).slice(0, 3).join(', ') || 'None';

    container.innerHTML = `
      <div class="hero-banner" style="background-color: var(--bg-secondary);">
        <div class="hero-content">
          <img src="${photoUrl}" class="hero-poster" alt="${data.name}" style="height: 250px; width: 170px;" />
          <div class="hero-details">
            <h2 class="hero-title">${data.name}</h2>
            <div class="hero-meta">
              <span>Known For: <strong>${data.known_for_department}</strong></span>
              <span>•</span>
              <span>Popularity: <strong style="color: #fbbf24;">${data.popularity ? data.popularity.toFixed(1) : 0}</strong></span>
              <span>•</span>
              <span>Gender: ${data.gender === 1 ? 'Female' : (data.gender === 2 ? 'Male' : 'Non-binary/Other')}</span>
            </div>
            <p class="hero-overview">${data.biography || 'No biography available on record.'}</p>
            <div class="meta-grid">
              <div class="meta-item">
                <div class="meta-label">Born</div>
                <div class="meta-value">${birthday}${deathday}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">Place of Birth</div>
                <div class="meta-value">${data.place_of_birth || 'N/A'}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">Also Known As</div>
                <div class="meta-value" style="font-size: 12px;">${aliases}</div>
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
  const query = document.getElementById('person-id').value.trim() || 'Brad Pitt';
  const append = document.getElementById('append-to-response').value.trim();
  explorer.resolveId('person', query, (id) => {
    explorer.execute(`/person/${id}`, { append_to_response: append });
  });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('person-id').value = chip.dataset.title;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
