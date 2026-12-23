const explorer = new TMDBExplorer({
  endpoint: '/movie/550/credits',
  mockKey: 'movie_credits',
  onRenderVisual: (data, container) => {
    const cast = data.cast || [];
    const crew = data.crew || [];

    let castCards = cast.slice(0, 18).map(c => {
      const profile = c.profile_path ? `${TMDB_IMAGE_BASE}w185${c.profile_path}` : 'https://placehold.co/185x278/1a1f2e/9ba6be?text=No+Photo';
      return `
        <div class="media-card">
          <img src="${profile}" class="card-thumb" alt="${c.name}" />
          <div class="card-body">
            <div class="card-title">${c.name}</div>
            <div class="card-sub">
              <span>${c.character || 'Role unspecified'}</span>
            </div>
            <div class="card-sub" style="font-size: 11px; color: var(--text-dim);">
              <span>Order: ${c.order}</span>
              <span>Pop: ${c.popularity ? c.popularity.toFixed(1) : '0'}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    let crewRows = crew.slice(0, 25).map(cr => `
      <tr>
        <td><strong>${cr.name}</strong></td>
        <td><span class="genre-tag">${cr.department}</span></td>
        <td>${cr.job}</td>
        <td style="color: var(--text-dim);">${cr.popularity ? cr.popularity.toFixed(1) : '-'}</td>
      </tr>
    `).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>Top Cast (${cast.length} total)</span>
      </div>
      <div class="card-grid">${castCards}</div>

      <div class="section-title" style="margin-top: 36px;">
        <span>Key Crew Members (${crew.length} total)</span>
      </div>
      <div class="schema-table-container">
        <table class="schema-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Department</th>
              <th>Job Title</th>
              <th>Popularity</th>
            </tr>
          </thead>
          <tbody>${crewRows}</tbody>
        </table>
      </div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const query = document.getElementById('movie-id').value.trim() || 'Fight Club';
  const lang = document.getElementById('language').value.trim() || 'en-US';
  explorer.resolveId('movie', query, (id) => {
    explorer.execute(`/movie/${id}/credits`, { language: lang });
  });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('movie-id').value = chip.dataset.title;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
