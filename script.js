const API_KEY = "4d5bc390";

const searchForm = document.querySelector("#searchForm");
const searchInput = document.querySelector("#searchInput");
const moviesGrid = document.querySelector("#moviesGrid");
const sortSelect = document.querySelector("#sortSelect");
const resultsInfo = document.querySelector("#resultsInfo");

let currentMovies = [];

// EVENT LISTENER
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const searchTerm = searchInput.value.trim();
  if (searchTerm) {
    fetchMovies(searchTerm);
  }
});

// SHOW SKELETON LOADING CARDS
function showSkeletons() {
  let skeletonHTML = "";
  for (let i = 0; i < 10; i++) {
    skeletonHTML += `
    <div class="movie-card movie-card--skeleton">
    <div class="movie-card__img--skeleton"></div>
    <div class="movie-card__title--skeleton"></div>
    <div class="movie-card__year--skeleton"></div>    
    </div>
    `;
  }
  moviesGrid.innerHTML = skeletonHTML;
}

// FETCH MOVIES FROM API
async function fetchMovies(searchTerm) {
  showSkeletons();

  try {
    const movies = await fetch(
      `https://www.omdbapi.com/?apikey=${API_KEY}&s=${searchTerm}`,
    );
    const data = await movies.json();

    if (data.Response === "False") {
      resultsInfo.textContent = `Showing: ${searchTerm}`;
      moviesGrid.innerHTML = `<p>No movies found.</p>`;
      currentMovies = [];
      return;
    }

    currentMovies = data.Search;
    sortSelect.value = "default";
    displayMovies(currentMovies);
    resultsInfo.textContent = `Showing: ${searchTerm}`;
  } catch (error) {
    console.error(error);
    moviesGrid.innerHTML = `<p>Something went wrong. Please try again.</p>`;
    currentMovies = [];
  }
}

fetchMovies("Marvel");

// DISPLAY MOVIES
function displayMovies(movies) {
  const movieResults = movies
    .map((movie) => {
      const poster = movie.Poster !== "N/A" ? movie.Poster : "";
      return `<div class="movie-card">
            ${
              poster
                ? `<img
                class="movie-card__img"
                src="${poster}" alt="${movie.Title}">`
                : `<div class="movie-card__poster-placeholder">No Poster</div>`
            }
                <h2 class="movie-card__title">${movie.Title}</h2>
                <p class="movie-card__year">${movie.Year}</p>
        </div>`;
    })
    .join("");
  moviesGrid.innerHTML = movieResults;

// ADD ERROR LISTENERS AFTER DOM INSERTION
  const images = moviesGrid.querySelectorAll(".movie-card__img");
  images.forEach((img) => {
    img.addEventListener("error", () => {
      img.outerHTML = `<div class="movie-card__poster-placeholder">
          Movie Poster<br />Not Available
        </div>`;
    });
  });
}

// SORT MOVIES
sortSelect.addEventListener("change", (event) => {
  sortMovies(event.target.value);
});

function sortMovies(sortValue) {
  if (currentMovies.length === 0) return;
  let sortedMovies = [...currentMovies];

  if (sortValue === "a-z") {
    sortedMovies.sort((a, b) => a.Title.localeCompare(b.Title));
  } else if (sortValue === "z-a") {
    sortedMovies.sort((a, b) => b.Title.localeCompare(a.Title));
  } else if (sortValue === "newest") {
    sortedMovies.sort((a, b) => Number(b.Year) - Number(a.Year));
  } else if (sortValue === "oldest") {
    sortedMovies.sort((a, b) => Number(a.Year) - Number(b.Year));
  }

  displayMovies(sortedMovies);
}
