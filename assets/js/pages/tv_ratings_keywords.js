const explorer = new TMDBExplorer({
  endpoint: '/tv/1399/content_ratings',
  mockKey: 'tv_content_ratings',
  onRenderVisual: (data, container) => {
    const results = data.results || [];
    let rows = results.map(r => `
      <tr>
        <td><strong>${r.iso_3166_1}</strong></td>
        <td><span class="genre-tag" style="background: rgba(239,68,68,0.15); color: #f87171;">${r.rating}</span></td>
        <td>${r.descriptors ? r.descriptors.join(', ') : 'Standard broadcast classification'}</td>
      </tr>
    `).join('');

    container.innerHTML = `
      <div class="section-title">
        <span>Global TV Content Ratings (${results.length} jurisdictions)</span>
      </div>
      <div class="schema-table-container">
        <table class="schema-table">
          <thead>
            <tr>
              <th>Country Code</th>
              <th>Content Rating</th>
              <th>Descriptors / Guidance</th>
            </tr>
          </thead>
          <tbody>${rows || '<tr><td colspan="3">No ratings recorded.</td></tr>'}</tbody>
        </table>
      </div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const query = document.getElementById('tv-id').value.trim() || 'Game of Thrones';
  explorer.resolveId('tv', query, (id) => {
    explorer.execute(`/tv/${id}/content_ratings`);
  });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('tv-id').value = chip.dataset.title;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
