function getApiKey() {
  return window.TMDB_CONFIG ? TMDB_CONFIG.getApiKey() : "";
}
const TMDB_API_BASE = window.TMDB_CONFIG ? TMDB_CONFIG.apiBase : "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = window.TMDB_CONFIG ? TMDB_CONFIG.imageBase : "https://image.tmdb.org/t/p";

let currentMediaType = "movie";
let activeTab = "all";
let activeRequestId = 0;
let rawImageData = { posters: [], backdrops: [], logos: [] };

function setMediaType(type) {
  currentMediaType = type;
  document.getElementById("typeMovie").classList.toggle("active", type === "movie");
  document.getElementById("typeTV").classList.toggle("active", type === "tv");
  closeResultsPicker();
}

function loadSample(type, title) {
  setMediaType(type);
  document.getElementById("searchInput").value = title;
  executeSearch();
}

document.getElementById("searchInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    executeSearch();
  }
});

function closeResultsPicker() {
  document.getElementById("resultsPicker").style.display = "none";
  document.getElementById("resultsList").innerHTML = "";
}

function selectSearchResult(id) {
  closeResultsPicker();
  loadMediaById(id);
}

async function executeSearch() {
  const query = document.getElementById("searchInput").value.trim();
  if (!query) {
    showStatus("Missing search term", "Enter a movie or TV title (e.g. Fight Club) or a numeric TMDB ID.", false);
    return;
  }

  if (!getApiKey()) {
    showKeyRequiredStatus();
    return;
  }

  const requestId = ++activeRequestId;
  closeResultsPicker();

  // Numeric input still works as a direct TMDB ID fallback
  if (/^\d+$/.test(query)) {
    await loadMediaById(parseInt(query, 10), requestId);
    return;
  }

  const mediaLabel = currentMediaType === "movie" ? "movies" : "TV shows";
  showStatus("Searching...", `Looking up "${query}" in TMDB ${mediaLabel}...`, true);
  clearDisplay();

  try {
    const searchRes = await fetch(
      `${TMDB_API_BASE}/search/${currentMediaType}?api_key=${encodeURIComponent(getApiKey())}&query=${encodeURIComponent(query)}&include_adult=false&page=1`
    );
    if (requestId !== activeRequestId) return;
    if (!searchRes.ok) {
      throw new Error(`TMDB search returned HTTP ${searchRes.status}`);
    }

    const data = await searchRes.json();
    const results = data.results || [];

    if (results.length === 0) {
      showStatus("No results found", `No ${mediaLabel} matched "${query}". Try a different title or paste a TMDB ID.`, false);
      return;
    }

    if (results.length === 1) {
      await loadMediaById(results[0].id, requestId);
      return;
    }

    hideStatus();
    renderResultsPicker(results, query);
  } catch (err) {
    if (requestId !== activeRequestId) return;
    showStatus("Search Failed", err.message || "Could not search TMDB.", false);
  }
}

function renderResultsPicker(results, query) {
  const picker = document.getElementById("resultsPicker");
  const list = document.getElementById("resultsList");
  const title = document.getElementById("resultsPickerTitle");
  const mediaLabel = currentMediaType === "movie" ? "movies" : "TV shows";

  title.textContent = `${results.length} ${mediaLabel} found for "${query}" — choose a title`;
  list.innerHTML = "";

  results.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "result-item";

    if (item.poster_path) {
      const img = document.createElement("img");
      img.className = "result-poster";
      img.src = `${TMDB_IMAGE_BASE}/w92${item.poster_path}`;
      img.alt = item.title || item.name || "Poster";
      img.loading = "lazy";
      btn.appendChild(img);
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "result-poster result-poster-placeholder";
      placeholder.textContent = "No poster";
      btn.appendChild(placeholder);
    }

    const info = document.createElement("div");
    info.className = "result-info";

    const name = document.createElement("div");
    name.className = "result-title";
    name.textContent = item.title || item.name || "Untitled";

    const releaseDate = item.release_date || item.first_air_date || "";
    const metaParts = [];
    if (releaseDate) metaParts.push(releaseDate.slice(0, 4));
    if (typeof item.vote_average === "number" && item.vote_average > 0) {
      metaParts.push(`★ ${item.vote_average.toFixed(1)}`);
    }

    const meta = document.createElement("div");
    meta.className = "result-meta";
    meta.textContent = metaParts.join(" · ") || "No release info";

    const overview = document.createElement("div");
    overview.className = "result-overview";
    overview.textContent = item.overview || "No synopsis.";

    info.append(name, meta, overview);
    btn.appendChild(info);
    btn.addEventListener("click", () => selectSearchResult(item.id));
    list.appendChild(btn);
  });

  picker.style.display = "block";
}

async function loadMediaById(id, requestId = ++activeRequestId) {
  if (!getApiKey()) {
    showKeyRequiredStatus();
    return;
  }

  showStatus("Loading...", "Fetching images and details from TMDB...", true);
  clearDisplay();

  try {
    const [metaRes, imagesRes] = await Promise.all([
      fetch(`${TMDB_API_BASE}/${currentMediaType}/${id}?api_key=${encodeURIComponent(getApiKey())}`),
      fetch(`${TMDB_API_BASE}/${currentMediaType}/${id}/images?api_key=${encodeURIComponent(getApiKey())}`)
    ]);

    if (requestId !== activeRequestId) return;

    if (!metaRes.ok || !imagesRes.ok) {
      if (metaRes.status === 404 || imagesRes.status === 404) {
        throw new Error(`Media not found for ${currentMediaType.toUpperCase()} ID ${id}`);
      }
      throw new Error(`TMDB API returned HTTP ${metaRes.status || imagesRes.status}`);
    }

    const meta = await metaRes.json();
    const images = await imagesRes.json();
    if (requestId !== activeRequestId) return;

    rawImageData = {
      posters: images.posters || [],
      backdrops: images.backdrops || [],
      logos: images.logos || []
    };

    renderBanner(meta);
    populateLanguageOptions();
    applyFilters();
    hideStatus();
  } catch (err) {
    if (requestId !== activeRequestId) return;
    showStatus("Request Failed", err.message || "Could not retrieve TMDB images.", false);
  }
}

function renderBanner(meta) {
  const banner = document.getElementById("mediaBanner");
  const title = meta.title || meta.name || "Untitled";
  const releaseDate = meta.release_date || meta.first_air_date || "";
  const year = releaseDate ? `(${releaseDate.substring(0, 4)})` : "";

  document.getElementById("bannerTitle").textContent = title;
  document.getElementById("bannerYear").textContent = year;
  document.getElementById("bannerTagline").textContent = meta.tagline || "";
  document.getElementById("bannerOverview").textContent = meta.overview || "No overview available.";
  banner.style.display = "flex";
}

function populateLanguageOptions() {
  const select = document.getElementById("langFilter");
  const currentVal = select.value;
  const allLangs = new Set();

  [...rawImageData.posters, ...rawImageData.backdrops, ...rawImageData.logos].forEach((img) => {
    if (img.iso_639_1) {
      allLangs.add(img.iso_639_1.toLowerCase());
    } else {
      allLangs.add("null");
    }
  });

  select.innerHTML = '<option value="all">All Languages</option>';
  const sorted = Array.from(allLangs).sort();
  sorted.forEach((l) => {
    const opt = document.createElement("option");
    opt.value = l;
    opt.textContent = l === "null" ? "Textless (null)" : l.toUpperCase();
    select.appendChild(opt);
  });

  if (Array.from(select.options).some((o) => o.value === currentVal)) {
    select.value = currentVal;
  }
}

function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll(".filter-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-tab") === tab);
  });
  applyFilters();
}

function applyFilters() {
  const lang = document.getElementById("langFilter").value;
  const sort = document.getElementById("sortSelect").value;

  const filterList = (list) => {
    return list.filter((img) => {
      if (lang === "all") return true;
      if (lang === "null") return !img.iso_639_1;
      return (img.iso_639_1 || "").toLowerCase() === lang;
    }).sort((a, b) => {
      if (sort === "rating") {
        return (b.vote_average || 0) - (a.vote_average || 0);
      }
      if (sort === "res") {
        return (b.width * b.height) - (a.width * a.height);
      }
      return 0;
    });
  };

  const filteredPosters = filterList(rawImageData.posters);
  const filteredBackdrops = filterList(rawImageData.backdrops);
  const filteredLogos = filterList(rawImageData.logos);

  const total = filteredPosters.length + filteredBackdrops.length + filteredLogos.length;
  document.getElementById("countAll").textContent = total;
  document.getElementById("countPosters").textContent = filteredPosters.length;
  document.getElementById("countBackdrops").textContent = filteredBackdrops.length;
  document.getElementById("countLogos").textContent = filteredLogos.length;
  document.getElementById("postersBadge").textContent = filteredPosters.length;
  document.getElementById("backdropsBadge").textContent = filteredBackdrops.length;
  document.getElementById("logosBadge").textContent = filteredLogos.length;

  document.getElementById("filterToolbar").style.display = "flex";

  renderSection("secPosters", "gridPosters", filteredPosters, "poster", activeTab === "all" || activeTab === "posters");
  renderSection("secBackdrops", "gridBackdrops", filteredBackdrops, "backdrop", activeTab === "all" || activeTab === "backdrops");
  renderSection("secLogos", "gridLogos", filteredLogos, "logo", activeTab === "all" || activeTab === "logos");
}

function getAspectRatioLabel(ratio, kind) {
  if (!ratio || isNaN(ratio)) return "Custom";
  if (Math.abs(ratio - 0.667) < 0.05) return "2:3 Poster";
  if (Math.abs(ratio - 1.778) < 0.05) return "16:9 Backdrop";
  if (Math.abs(ratio - 1.333) < 0.05) return "4:3 Standard";
  return `${ratio.toFixed(2)}:1`;
}

function renderSection(sectionId, gridId, list, kind, shouldShow) {
  const section = document.getElementById(sectionId);
  const grid = document.getElementById(gridId);

  if (!shouldShow || list.length === 0) {
    section.style.display = "none";
    grid.innerHTML = "";
    return;
  }

  section.style.display = "block";
  grid.innerHTML = "";

  const fragment = document.createDocumentFragment();

  list.forEach((img) => {
    const card = document.createElement("div");
    card.className = "image-card";

    const ar = img.aspect_ratio || (img.width && img.height ? img.width / img.height : (kind === "poster" ? 0.667 : 1.778));
    const thumbSize = kind === "backdrop" ? "w780" : "w500";
    const thumbUrl = `${TMDB_IMAGE_BASE}/${thumbSize}${img.file_path}`;
    const origUrl = `${TMDB_IMAGE_BASE}/original${img.file_path}`;
    const ratioLabel = getAspectRatioLabel(ar, kind);
    const langLabel = img.iso_639_1 ? img.iso_639_1.toUpperCase() : "Textless";

    const mediaBoxClass = kind === "logo" ? "media-box logo-box" : "media-box";
    const boxStyle = `aspect-ratio: ${ar};`;

    card.innerHTML = `
      <div class="${mediaBoxClass}" style="${boxStyle}">
        <div class="card-badges-overlay">
          <span class="overlay-pill">${langLabel}</span>
          <span class="overlay-pill">${ratioLabel}</span>
        </div>
        <img src="${thumbUrl}" alt="${kind}" loading="lazy">
      </div>
      <div class="card-details">
        <div class="detail-row">
          <span class="detail-label">Type</span>
          <span class="detail-val tag" style="text-transform: capitalize;">${kind}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Resolution</span>
          <span class="detail-val">${img.width} &times; ${img.height}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Aspect Ratio</span>
          <span class="detail-val">${Number(ar).toFixed(3)} (${ratioLabel})</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Language</span>
          <span class="detail-val">${langLabel}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Rating</span>
          <span class="detail-val">&#9733; ${(img.vote_average || 0).toFixed(1)} (${img.vote_count || 0})</span>
        </div>
        <div class="card-actions">
          <button type="button" class="action-btn copy-url-btn">Copy URL</button>
          <a class="action-btn" href="${origUrl}" target="_blank" rel="noopener noreferrer">Original</a>
        </div>
      </div>
    `;

    const caption = `${img.width}x${img.height} ${kind.toUpperCase()} (${ratioLabel})`;
    card.querySelector(".media-box").addEventListener("click", () => openLightbox(origUrl, caption));
    const copyBtn = card.querySelector(".copy-url-btn");
    copyBtn.addEventListener("click", () => copyUrl(copyBtn, origUrl));

    fragment.appendChild(card);
  });

  grid.appendChild(fragment);
}

function copyUrl(btn, url) {
  navigator.clipboard.writeText(url).then(() => {
    const originalText = btn.textContent;
    btn.textContent = "Copied!";
    btn.classList.add("copied");
    setTimeout(() => {
      btn.textContent = originalText;
      btn.classList.remove("copied");
    }, 1500);
  }).catch(() => {
    window.prompt("Copy URL:", url);
  });
}

function openLightbox(url, caption) {
  const modal = document.getElementById("lightbox");
  const img = document.getElementById("lightboxImg");
  const cap = document.getElementById("lightboxCaption");
  const link = document.getElementById("lightboxLink");

  img.src = url;
  cap.textContent = caption;
  link.href = url;
  modal.style.display = "flex";
}

function closeLightbox(e) {
  if (e && e.target !== e.currentTarget && !e.target.classList.contains("lightbox-close")) return;
  const modal = document.getElementById("lightbox");
  modal.style.display = "none";
  document.getElementById("lightboxImg").src = "";
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeLightbox();
  }
});

function showStatus(title, desc, isBusy) {
  const box = document.getElementById("statusBox");
  document.getElementById("spinner").style.display = isBusy ? "block" : "none";
  document.getElementById("statusTitle").textContent = title;
  document.getElementById("statusDesc").textContent = desc;
  box.style.display = "block";
}

function hideStatus() {
  document.getElementById("statusBox").style.display = "none";
}

function clearDisplay() {
  document.getElementById("mediaBanner").style.display = "none";
  document.getElementById("filterToolbar").style.display = "none";
  document.getElementById("secPosters").style.display = "none";
  document.getElementById("secBackdrops").style.display = "none";
  document.getElementById("secLogos").style.display = "none";
  document.getElementById("gridPosters").innerHTML = "";
  document.getElementById("gridBackdrops").innerHTML = "";
  document.getElementById("gridLogos").innerHTML = "";
}

function updateApiStatusBadge() {
  const badge = document.getElementById("api-status-badge");
  if (!badge) return;
  if (getApiKey()) {
    badge.className = "badge badge-live";
    badge.innerHTML = '<span class="badge-dot"></span> Live API Mode';
  } else {
    badge.className = "badge badge-mock";
    badge.innerHTML = '<span class="badge-dot"></span> API Key Required';
  }
}

function showKeyRequiredStatus() {
  showStatus(
    "API Key Required",
    'No API key is bundled with this site. Click "Configure API Key" and paste your own TMDB v3 API key to search titles and fetch images.',
    false
  );
}

function initApiKeyModal() {
  const overlay = document.getElementById("key-modal-overlay");
  const input = document.getElementById("modal-key-input");
  const openBtn = document.getElementById("open-key-modal-btn");
  const saveBtn = document.getElementById("modal-save-btn");
  const cancelBtn = document.getElementById("modal-cancel-btn");
  const clearBtn = document.getElementById("modal-clear-btn");

  const close = () => { overlay.style.display = "none"; };

  openBtn.addEventListener("click", () => {
    input.value = getApiKey();
    overlay.style.display = "flex";
    input.focus();
  });
  cancelBtn.addEventListener("click", close);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      saveBtn.click();
    }
  });
  saveBtn.addEventListener("click", () => {
    const key = input.value.trim();
    TMDB_CONFIG.setApiKey(key);
    updateApiStatusBadge();
    close();
    if (key) {
      hideStatus();
      alert("API Key saved. Live requests are now active.");
    } else {
      showKeyRequiredStatus();
      alert("No API key entered. Staying in offline mode.");
    }
  });
  clearBtn.addEventListener("click", () => {
    TMDB_CONFIG.setApiKey("");
    input.value = "";
    updateApiStatusBadge();
    close();
    showKeyRequiredStatus();
    alert("API Key removed.");
  });
}

function bindEventListeners() {
  document.getElementById("typeMovie").addEventListener("click", () => setMediaType("movie"));
  document.getElementById("typeTV").addEventListener("click", () => setMediaType("tv"));
  document.getElementById("searchBtn").addEventListener("click", executeSearch);
  document.querySelector(".results-cancel").addEventListener("click", closeResultsPicker);
  document.querySelectorAll(".sample-pill").forEach((pill) => {
    pill.addEventListener("click", () => loadSample(pill.dataset.media, pill.dataset.title));
  });
  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchTab(tab.dataset.tab));
  });
  document.getElementById("langFilter").addEventListener("change", applyFilters);
  document.getElementById("sortSelect").addEventListener("change", applyFilters);

  const lightbox = document.getElementById("lightbox");
  lightbox.addEventListener("click", closeLightbox);
  document.querySelector(".lightbox-content").addEventListener("click", (e) => e.stopPropagation());
  document.querySelector(".lightbox-close").addEventListener("click", () => closeLightbox());
}

bindEventListeners();
initApiKeyModal();
updateApiStatusBadge();
if (!getApiKey()) showKeyRequiredStatus();
