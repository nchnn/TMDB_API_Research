const explorer = new TMDBExplorer({
  endpoint: '/movie/550/release_dates',
  mockKey: 'movie_release_dates',
  onRenderVisual: (data, container) => {
    const results = data.results || [];
    const typeMap = {
      1: 'Premiere',
      2: 'Theatrical (limited)',
      3: 'Theatrical',
      4: 'Digital',
      5: 'Physical',
      6: 'TV'
    };

    let rows = [];
    results.slice(0, 15).forEach(r => {
      (r.release_dates || []).forEach(rd => {
        rows.push(`
          <tr>
            <td><strong>${r.iso_3166_1}</strong></td>
            <td><span class="genre-tag">${rd.certification || 'Unrated'}</span></td>
            <td>${typeMap[rd.type] || ('Type ' + rd.type)}</td>
            <td>${(rd.release_date || '').slice(0, 10)}</td>
            <td style="color: var(--text-dim);">${rd.note || '-'}</td>
          </tr>
        `);
      });
    });

    container.innerHTML = `
      <div class="section-title">
        <span>Global Release Dates & Regional Age Certifications</span>
      </div>
      <div class="schema-table-container">
        <table class="schema-table">
          <thead>
            <tr>
              <th>Country</th>
              <th>Certification</th>
              <th>Release Type</th>
              <th>Date</th>
              <th>Note / Festival</th>
            </tr>
          </thead>
          <tbody>${rows.join('')}</tbody>
        </table>
      </div>
    `;
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const query = document.getElementById('movie-id').value.trim() || 'Fight Club';
  explorer.resolveId('movie', query, (id) => {
    explorer.execute(`/movie/${id}/release_dates`);
  });
});

document.querySelectorAll('.sample-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.getElementById('movie-id').value = chip.dataset.title;
    document.getElementById('btn-fetch').click();
  });
});

explorer.execute();
