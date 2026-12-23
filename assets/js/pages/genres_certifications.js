const explorer = new TMDBExplorer({
  endpoint: '/genre/movie/list',
  mockKey: 'genres_movie',
  onRenderVisual: (data, container) => {
    if (data.genres) {
      let rows = data.genres.map(g => `
        <tr>
          <td><span class="genre-tag" style="font-size: 13px;">${g.id}</span></td>
          <td><strong>${g.name}</strong></td>
        </tr>
      `).join('');

      container.innerHTML = `
        <div class="section-title">
          <span>Standard Genres (${data.genres.length} categories)</span>
        </div>
        <div class="schema-table-container" style="max-width: 600px;">
          <table class="schema-table">
            <thead>
              <tr>
                <th style="width: 140px;">Genre ID</th>
                <th>Genre Name</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
    } else if (data.certifications) {
      const countries = Object.keys(data.certifications);
      let sections = countries.slice(0, 10).map(c => {
        const list = data.certifications[c] || [];
        const rows = list.map(item => `
          <tr>
            <td><strong>${item.certification}</strong></td>
            <td>${item.meaning}</td>
            <td>${item.order}</td>
          </tr>
        `).join('');

        return `
          <div style="margin-bottom: 24px;">
            <h3 style="color: #60a5fa; margin-bottom: 8px;">Country: ${c}</h3>
            <div class="schema-table-container">
              <table class="schema-table">
                <thead>
                  <tr>
                    <th style="width: 140px;">Certification</th>
                    <th>Meaning / Regulatory Scope</th>
                    <th style="width: 80px;">Order</th>
                  </tr>
                </thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          </div>
        `;
      }).join('');

      container.innerHTML = `
        <div class="section-title">
          <span>Global Certification Systems</span>
        </div>
        ${sections}
      `;
    }
  }
});

document.getElementById('btn-fetch').addEventListener('click', () => {
  const type = document.getElementById('ref-type').value;
  if (type === 'genres_movie') {
    explorer.mockKey = 'genres_movie';
    explorer.execute('/genre/movie/list');
  } else if (type === 'genres_tv') {
    explorer.mockKey = 'genres_tv';
    explorer.execute('/genre/tv/list');
  } else {
    explorer.mockKey = 'certifications_movie';
    explorer.execute('/certification/movie/list');
  }
});

explorer.execute();
