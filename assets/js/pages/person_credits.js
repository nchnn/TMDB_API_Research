const explorer = new TMDBExplorer({
  endpoint: '/person/287/combined_credits',
  mockKey: 'person_combined_credits',
  onRenderVisual: (data, container) => {
    const cast = data.cast || [];
    const crew = data.crew || [];

    let topCast = cast.slice(0, 15).map(c => {
      const poster = c.poster_path ? `${TMDB_IMAGE_BASE}w342${c.poster_path}` : 'https://placehold.co/342x513/1a1f2e/9ba6be?text=No+Poster';
      const title = c.title || c.name || 'Untitled';
      const year = (c.release_date || c.first_air_date || '').slice(0, 4) || 'TBA';
      return `
        <div class="media-card">
          <img src="${poster}" class="card-thumb" alt="${title}" />
          <div class="card-body">
            <div class="card-title" title="${title}">${title}</div>
            <div class="card-sub">
              <span>${year}</span>
              <span class="card-rating">★ ${c.vote_average ? c.vote_average.toFixed(1) : 'NR'}</span>
            </div>
            <div class="card-sub" style="font-size: 11px; color: var(--accent);">
              ${c.character ? 'as ' + c.character : 'Cast'}
            </div>
          </div>
        </div>
      `;
    }).join('');

    let topCrew = crew.slice(0, 12).map(cr => `
      <tr>
        <td><strong>${cr.title || cr.name || 'Untitled'}</strong></td>
        <td><span class="genre-tag">${cr.department}</span></td>
        <td>${cr.job}</td>
        <td>${(cr.release_date || cr.first_air_date || '').slice(0, 4) || 'TBA'}</td>
      </tr>
    `).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>Featured Acting Roles (${cast.length} total titles)</span>
      </div>
      <div class="card-grid">${topCast}</div>

      <div class="section-title" style="margin-top: 36px;">
        <span>Production & Crew Credits (${crew.length} total entries)</span>
      </div>
      <div class="schema-table-container">
        <table class="schema-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Department</th>
              <th>Job</th>
              <th>Year</th>
            </tr>
          </thead>
          <tbody>${topCrew || '<tr><td colspan="4">No crew credits recorded.</td></tr>'}</tbody>
        </table>
      </div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const query = document.getElementById('person-id').value.trim() || 'Brad Pitt';
  const type = document.getElementById('credits-type').value;
  explorer.resolveId('person', query, (id) => {
    explorer.execute(`/person/${id}/${type}`);
  });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('person-id').value = chip.dataset.title;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
