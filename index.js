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

async function fetchMovies(query) {
  const trimmed = query.trim();
  if (!trimmed) return;

  resultsHeading.textContent = `Results for "${trimmed}"`;
  moviesGrid.innerHTML = "";
  showStatus("");
  showLoading(true);

  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
    trimmed
  )}&media=movie&limit=24`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }

    const data = await res.json();
    currentMovies = (data.results || []).map((item) => ({
      title: item.trackName || "Untitled",
      year: item.releaseDate ? new Date(item.releaseDate).getFullYear() : 0,
      genre: item.primaryGenreName || "Movie",
      poster: item.artworkUrl100
        ? item.artworkUrl100.replace("100x100bb", "600x600bb")
        : "",
    }));

    renderMovies(currentMovies);
  } catch (error) {
    console.error("Failed to fetch movies:", error);
    currentMovies = [];
    showStatus("Something went wrong loading movies. Please try again.");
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
