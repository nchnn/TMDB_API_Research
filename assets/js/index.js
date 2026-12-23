const explorer = new TMDBExplorer();

// Client-side instant filter
const filterInput = document.getElementById('filter-input');
filterInput.addEventListener('input', (e) => {
  const q = e.target.value.toLowerCase().trim();
  document.querySelectorAll('.endpoint-item').forEach(item => {
    const text = item.textContent.toLowerCase();
    const matches = text.includes(q);
    item.style.display = matches ? 'flex' : 'none';
  });

  document.querySelectorAll('.hub-card').forEach(card => {
    const visibleItems = card.querySelectorAll('.endpoint-item[style="display: flex;"]');
    const anyVisible = visibleItems.length > 0 || !q;
    card.style.display = anyVisible ? 'flex' : 'none';
  });
});
