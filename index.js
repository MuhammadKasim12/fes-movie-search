const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const resultsHeading = document.getElementById("results-heading");
const loadingSpinner = document.getElementById("loading-spinner");
const statusMessage = document.getElementById("status-message");
const moviesGrid = document.getElementById("movies-grid");

let currentMovies = [];

function showLoading(isLoading) {
  loadingSpinner.classList.toggle("hidden", !isLoading);
}

function showStatus(text) {
  if (!text) {
    statusMessage.textContent = "";
    statusMessage.classList.add("hidden");
  } else {
    statusMessage.textContent = text;
    statusMessage.classList.remove("hidden");
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getSortedMovies(movies, sortOrder) {
  const copy = [...movies];

  if (sortOrder === "A_TO_Z") {
    copy.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortOrder === "Z_TO_A") {
    copy.sort((a, b) => b.title.localeCompare(a.title));
  } else if (sortOrder === "NEWEST") {
    copy.sort((a, b) => b.year - a.year);
  } else if (sortOrder === "OLDEST") {
    copy.sort((a, b) => a.year - b.year);
  }

  return copy;
}

function renderMovies(movies) {
  const sorted = getSortedMovies(movies, sortSelect.value);

  if (sorted.length === 0) {
    moviesGrid.innerHTML = "";
    showStatus("No movies found. Try a different title!");
    return;
  }

  showStatus("");
  moviesGrid.innerHTML = sorted
    .map(
      (movie) => `
      <article class="movie-card">
        <div class="movie-card__poster-wrap">
          <img
            class="movie-card__poster"
            src="${escapeHtml(movie.poster)}"
            alt="${escapeHtml(movie.title)} poster"
            loading="lazy"
          />
        </div>
        <div class="movie-card__body">
          <h3 class="movie-card__title">${escapeHtml(movie.title)}</h3>
          <div class="movie-card__meta">
            <span>${movie.year || "N/A"}</span>
            <span class="movie-card__badge">${escapeHtml(movie.genre)}</span>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

const FALLBACK_POSTER =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"><rect width="300" height="450" fill="#0b1120"/><text x="50%" y="50%" fill="#94a3b8" font-family="sans-serif" font-size="20" text-anchor="middle" dy=".3em">No Poster</text></svg>'
  );

async function fetchMovies(query) {
  const trimmed = query.trim();
  if (!trimmed) return;

  resultsHeading.textContent = `Results for "${trimmed}"`;
  moviesGrid.innerHTML = "";
  showStatus("");
  showLoading(true);

  const url = `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(trimmed)}`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }

    const data = await res.json();
    currentMovies = (Array.isArray(data) ? data : []).map(({ show }) => ({
      title: show.name || "Untitled",
      year: show.premiered ? Number(show.premiered.slice(0, 4)) : 0,
      genre: show.genres && show.genres.length > 0 ? show.genres[0] : show.type || "Show",
      poster: show.image?.medium || show.image?.original || FALLBACK_POSTER,
    }));

    renderMovies(currentMovies);
  } catch (error) {
    console.error("Failed to fetch titles:", error);
    currentMovies = [];
    showStatus("Something went wrong loading results. Please try again.");
  } finally {
    showLoading(false);
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  fetchMovies(searchInput.value);
});

sortSelect.addEventListener("change", () => {
  renderMovies(currentMovies);
});

// Load initial movies on first visit
fetchMovies("Batman");
