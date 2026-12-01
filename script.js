
// ========================================
// MOVIE EXPLORER - TMDB API
// ========================================

// Paste your TMDB Read Access Token here
const API_TOKEN = "api_token";

// HTML elements
const hero = document.querySelector(".hero");
const heroTitle = document.getElementById("heroTitle");
const heroRating = document.getElementById("heroRating");
const heroYear = document.getElementById("heroYear");
const heroDescription = document.getElementById("heroDescription");

const trendingCarousel = document.getElementById("trendingCarousel");
const trendingGrid = document.getElementById("trendingGrid");
const upcomingGrid = document.getElementById("upcomingGrid");
const watchlistGrid = document.getElementById("watchlistGrid");

const searchModal = document.getElementById("searchModal");
const genreModal = document.getElementById("genreModal");
const sortModal = document.getElementById("sortModal");
const languageModal = document.getElementById("languageModal");
const movieModal = document.getElementById("movieModal");

const movieInput = document.getElementById("movieInput");
const searchResults = document.getElementById("searchResults");
const searchHistoryContainer = document.getElementById("searchHistoryContainer");
const genreButtons = document.getElementById("genreButtons");
const genreModalMovies = document.getElementById("genreModalMovies");
const genreModalTitle = document.getElementById("genreModalTitle");
const sortResults = document.getElementById("sortResults");
const languageResults = document.getElementById("languageResults");
const languageSelect = document.getElementById("languageSelect");
const modalBody = document.getElementById("modalBody");

// Saved data
let trendingMovies = [];
let selectedMovie = null;
let genreList = [];
let selectedGenreId = null;
let selectedGenreName = "";

let trendingPage = 1;
let upcomingPage = 1;
let totalTrendingPages = 1;
let totalUpcomingPages = 1;

let searchHistory =
    JSON.parse(localStorage.getItem("movieSearchHistory")) || [];

let watchlist =
    JSON.parse(localStorage.getItem("movieWatchlist")) || [];

let personalRatings =
    JSON.parse(localStorage.getItem("moviePersonalRatings")) || {};


// ========================================
// API FUNCTION
// ========================================

async function getMovieData(url) {

    const response = await fetch(url, {
        headers: {
            Authorization: `Bearer ${API_TOKEN}`,
            accept: "application/json"
        }
    });

    if (!response.ok) {

        let message = "Unable to fetch movie data.";

        try {
            const errorData = await response.json();
            message = errorData.status_message || message;
        } catch (error) {
            // Keep default error message
        }

        throw new Error(message);
    }

    return await response.json();
}


// ========================================
// MODAL FUNCTIONS
// ========================================

function openModal(modal) {
    modal.style.display = "flex";
}

function closeModal(modal) {
    modal.style.display = "none";
}


// Open and close buttons
document.getElementById("openSearchButton").addEventListener("click", function () {
    openModal(searchModal);
    displaySearchHistory();
    movieInput.focus();
});

document.getElementById("closeSearchButton").addEventListener("click", function () {
    closeModal(searchModal);
});

document.getElementById("openGenresButton").addEventListener("click", function () {
    openModal(genreModal);
});

document.getElementById("closeGenreModalButton").addEventListener("click", function () {
    closeModal(genreModal);
});

document.getElementById("openSortButton").addEventListener("click", function () {
    openModal(sortModal);
});

document.getElementById("closeSortButton").addEventListener("click", function () {
    closeModal(sortModal);
});

document.getElementById("openLanguageButton").addEventListener("click", function () {
    openModal(languageModal);
});

document.getElementById("closeLanguageButton").addEventListener("click", function () {
    closeModal(languageModal);
});

document.getElementById("closeMovieModalButton").addEventListener("click", function () {
    closeModal(movieModal);
});


// Close popup by clicking outside it
[searchModal, genreModal, sortModal, languageModal, movieModal]
    .forEach(function (modal) {

        modal.addEventListener("click", function (event) {

            if (event.target === modal) {
                closeModal(modal);
            }

        });

    });


// Close popup using Escape key
document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        [searchModal, genreModal, sortModal, languageModal, movieModal]
            .forEach(closeModal);

    }

});


// ========================================
// POSTER IMAGE
// ========================================

function posterURL(path, size = "w500") {

    if (path) {
        return "https://image.tmdb.org/t/p/" + size + path;
    }

    return "https://placehold.co/300x450/222222/ffffff?text=No+Poster";
}


// ========================================
// HERO SECTION
// ========================================

function displayHero(movie) {

    selectedMovie = movie;

    heroTitle.textContent = movie.title || "Untitled movie";

    heroRating.textContent = movie.vote_average
        ? movie.vote_average.toFixed(1) + "/10"
        : "Not rated";

    heroYear.textContent = movie.release_date
        ? movie.release_date.substring(0, 4)
        : "Year unavailable";

    heroDescription.textContent =
        movie.overview || "No description available.";

    if (movie.backdrop_path) {

        hero.style.backgroundImage =
            "url('https://image.tmdb.org/t/p/original" +
            movie.backdrop_path + "')";

    }

    trendingCarousel.querySelectorAll(".trending-card")
        .forEach(function (card) {

            card.classList.toggle(
                "active",
                Number(card.dataset.movieId) === movie.id
            );

        });

}


// ========================================
// TRENDING MOVIES
// ========================================

function displayTrendingCarousel() {

    trendingCarousel.replaceChildren();

    trendingMovies.slice(0, 12).forEach(function (movie) {

        const card = document.createElement("div");
        card.className = "trending-card";
        card.dataset.movieId = movie.id;

        const image = document.createElement("img");
        image.src = posterURL(movie.poster_path, "w342");
        image.alt = movie.title + " poster";

        const title = document.createElement("h4");
        title.textContent = movie.title;

        card.append(image, title);

        card.addEventListener("click", function () {
            displayHero(movie);
        });

        trendingCarousel.appendChild(card);

    });

}


async function loadTrendingMovies() {

    trendingGrid.textContent = "Loading movies...";
    trendingCarousel.textContent = "Loading trending movies...";

    try {

        const data = await getMovieData(
            "https://api.themoviedb.org/3/trending/movie/day?language=en-US&page=1"
        );

        trendingMovies = data.results || [];

        trendingPage = 1;
        totalTrendingPages = data.total_pages || 1;

        trendingGrid.replaceChildren();

        displayTrendingCarousel();
        displayMovieList(trendingMovies, trendingGrid);

        if (trendingMovies.length > 0) {
            displayHero(trendingMovies[0]);
        }

        document.getElementById("loadMoreTrendingButton").style.display =
            trendingPage < totalTrendingPages ? "block" : "none";

    } catch (error) {

        trendingGrid.textContent = error.message;
        trendingCarousel.textContent = "Unable to load trending movies.";

    }

}


// Carousel arrows
document.getElementById("previousButton").addEventListener("click", function () {

    trendingCarousel.scrollBy({
        left: -500,
        behavior: "smooth"
    });

});

document.getElementById("nextButton").addEventListener("click", function () {

    trendingCarousel.scrollBy({
        left: 500,
        behavior: "smooth"
    });

});


// Load more trending
async function loadMoreTrendingMovies() {

    if (trendingPage >= totalTrendingPages) return;

    const button = document.getElementById("loadMoreTrendingButton");

    button.disabled = true;
    button.textContent = "Loading...";

    const nextPage = trendingPage + 1;

    try {

        const data = await getMovieData(
            "https://api.themoviedb.org/3/trending/movie/day?language=en-US&page=" +
            nextPage
        );

        trendingPage = nextPage;

        displayMovieList(data.results || [], trendingGrid);

        if (trendingPage >= (data.total_pages || totalTrendingPages)) {
            button.style.display = "none";
        }

    } catch (error) {

        alert(error.message);

    } finally {

        button.disabled = false;
        button.textContent = "Load More Movies";

    }

}

document.getElementById("loadMoreTrendingButton")
    .addEventListener("click", loadMoreTrendingMovies);


// ========================================
// UPCOMING MOVIES
// ========================================

async function loadUpcomingMovies() {

    upcomingGrid.textContent = "Loading upcoming movies...";

    try {

        const data = await getMovieData(
            "https://api.themoviedb.org/3/movie/upcoming?language=en-US&page=1&region=IN"
        );

        upcomingPage = 1;
        totalUpcomingPages = data.total_pages || 1;

        upcomingGrid.replaceChildren();

        displayMovieList(data.results || [], upcomingGrid);

        document.getElementById("loadMoreUpcomingButton").style.display =
            upcomingPage < totalUpcomingPages ? "block" : "none";

    } catch (error) {

        upcomingGrid.textContent = error.message;

    }

}


async function loadMoreUpcomingMovies() {

    if (upcomingPage >= totalUpcomingPages) return;

    const button = document.getElementById("loadMoreUpcomingButton");

    button.disabled = true;
    button.textContent = "Loading...";

    const nextPage = upcomingPage + 1;

    try {

        const data = await getMovieData(
            "https://api.themoviedb.org/3/movie/upcoming?language=en-US&page=" +
            nextPage + "&region=IN"
        );

        upcomingPage = nextPage;

        displayMovieList(data.results || [], upcomingGrid);

        if (upcomingPage >= (data.total_pages || totalUpcomingPages)) {
            button.style.display = "none";
        }

    } catch (error) {

        alert(error.message);

    } finally {

        button.disabled = false;
        button.textContent = "Load More Upcoming Movies";

    }

}

document.getElementById("loadMoreUpcomingButton")
    .addEventListener("click", loadMoreUpcomingMovies);


// ========================================
// GENRES
// ========================================

async function loadGenres() {

    genreButtons.textContent = "Loading genres...";

    try {

        const data = await getMovieData(
            "https://api.themoviedb.org/3/genre/movie/list?language=en"
        );

        genreList = data.genres || [];

        displayGenreButtons();
        fillFilterGenreDropdown();

    } catch (error) {

        genreButtons.textContent = error.message;

    }

}


function displayGenreButtons() {

    genreButtons.replaceChildren();

    genreList.forEach(function (genre) {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "genre-button";
        button.textContent = genre.name;

        button.addEventListener("click", function () {

            selectedGenreId = genre.id;
            selectedGenreName = genre.name;

            genreModalTitle.textContent =
                selectedGenreName + " Movies";

            genreButtons.querySelectorAll(".genre-button")
                .forEach(function (item) {

                    item.classList.toggle("active", item === button);

                });

            loadGenreMovies();

        });

        genreButtons.appendChild(button);

    });

}


async function loadGenreMovies() {

    if (!selectedGenreId) {
        genreModalMovies.textContent = "Please select a genre first.";
        return;
    }

    const year = document.getElementById("genreYear").value.trim();
    const rating = document.getElementById("genreRating").value;
    const sort = document.getElementById("genreSort").value;

    if (year && (!Number.isInteger(Number(year)) ||
        Number(year) < 1900 || Number(year) > 2100)) {

        genreModalMovies.textContent = "Please enter a valid year.";
        return;

    }

    genreModalMovies.textContent = "Loading movies...";

    let url =
        "https://api.themoviedb.org/3/discover/movie?with_genres=" +
        selectedGenreId +
        "&sort_by=" + encodeURIComponent(sort) +
        "&language=en-US&page=1";

    if (year) {
        url += "&primary_release_year=" + encodeURIComponent(year);
    }

    if (rating !== "0") {
        url += "&vote_average.gte=" + encodeURIComponent(rating);
    }

    try {

        const data = await getMovieData(url);

        genreModalMovies.replaceChildren();

        if (!data.results || data.results.length === 0) {
            genreModalMovies.textContent = "No movies found.";
            return;
        }

        displayMovieList(data.results, genreModalMovies);

    } catch (error) {

        genreModalMovies.textContent = error.message;

    }

}


document.getElementById("applyGenreFiltersButton")
    .addEventListener("click", loadGenreMovies);


document.getElementById("resetGenreFiltersButton")
    .addEventListener("click", function () {

        document.getElementById("genreYear").value = "";
        document.getElementById("genreRating").value = "0";
        document.getElementById("genreSort").value = "popularity.desc";

        if (selectedGenreId) {
            loadGenreMovies();
        } else {
            genreModalMovies.textContent = "Select a genre first.";
        }

    });


// Fill genre dropdown for advanced filters
function fillFilterGenreDropdown() {

    const dropdown = document.getElementById("filterGenre");

    dropdown.replaceChildren();

    const allOption = document.createElement("option");
    allOption.value = "";
    allOption.textContent = "All Genres";

    dropdown.appendChild(allOption);

    genreList.forEach(function (genre) {

        const option = document.createElement("option");

        option.value = genre.id;
        option.textContent = genre.name;

        dropdown.appendChild(option);

    });

}


// ========================================
// ADVANCED FILTERS
// ========================================

async function applyAdvancedFilters() {

    const genre = document.getElementById("filterGenre").value;
    const year = document.getElementById("filterYear").value.trim();
    const rating = document.getElementById("filterRating").value;
    const sort = document.getElementById("filterSort").value;

    if (year && (!Number.isInteger(Number(year)) ||
        Number(year) < 1900 || Number(year) > 2100)) {

        alert("Please enter a valid year.");
        return;

    }

    const results = document.getElementById("filterResults");

    results.textContent = "Finding movies...";

    let url =
        "https://api.themoviedb.org/3/discover/movie?language=en-US&page=1" +
        "&sort_by=" + encodeURIComponent(sort) +
        "&vote_count.gte=10";

    if (genre) url += "&with_genres=" + encodeURIComponent(genre);
    if (year) url += "&primary_release_year=" + encodeURIComponent(year);
    if (rating !== "0") url += "&vote_average.gte=" + encodeURIComponent(rating);

    try {

        const data = await getMovieData(url);

        results.replaceChildren();

        if (!data.results || data.results.length === 0) {
            results.textContent = "No movies match these filters.";
            return;
        }

        displayMovieList(data.results, results);

    } catch (error) {

        results.textContent = error.message;

    }

}


document.getElementById("applyFiltersButton")
    .addEventListener("click", applyAdvancedFilters);


document.getElementById("resetFiltersButton")
    .addEventListener("click", function () {

        document.getElementById("filterGenre").value = "";
        document.getElementById("filterYear").value = "";
        document.getElementById("filterRating").value = "0";
        document.getElementById("filterSort").value = "popularity.desc";

        document.getElementById("filterResults").textContent =
            "Apply filters to find movies.";

    });


// ========================================
// SORT MOVIES POPUP
// ========================================

async function sortMovies() {

    const selectedOption =
        document.querySelector('input[name="sortChoice"]:checked');

    if (!selectedOption) {

        alert("Please select a sorting option.");
        return;

    }

    const choice = selectedOption.value;

    let url =
        "https://api.themoviedb.org/3/discover/movie?language=en-US&page=1";

    if (choice === "top") {

        // Highest rated movies
        url += "&sort_by=vote_average.desc&vote_count.gte=300";

    } else if (choice === "long") {

        // Movies with runtime of at least 150 minutes
        url += "&with_runtime.gte=150&sort_by=popularity.desc";

    } else if (choice === "short") {

        // Movies with runtime up to 89 minutes
        url += "&with_runtime.lte=89&sort_by=popularity.desc";

    }

    sortResults.textContent = "Finding movies...";

    try {

        const data = await getMovieData(url);

        sortResults.replaceChildren();

        if (!data.results || data.results.length === 0) {

            sortResults.textContent = "No movies found for this option.";
            return;

        }

        displayMovieList(data.results, sortResults);

    } catch (error) {

        sortResults.textContent =
            "Could not sort movies: " + error.message;

    }

}


document.getElementById("applySortButton")
    .addEventListener("click", sortMovies);


// ========================================
// BROWSE BY LANGUAGE
// ========================================

async function loadLanguages() {

    languageSelect.innerHTML =
        '<option value="">Loading languages...</option>';

    try {

        const languages = await getMovieData(
            "https://api.themoviedb.org/3/configuration/languages"
        );

        // Sort languages alphabetically
        languages.sort(function (a, b) {
            return a.english_name.localeCompare(b.english_name);
        });

        languageSelect.replaceChildren();

        const firstOption = document.createElement("option");
        firstOption.value = "";
        firstOption.textContent = "Select a language";

        languageSelect.appendChild(firstOption);

        languages.forEach(function (language) {

            if (!language.iso_639_1 || !language.english_name) return;

            const option = document.createElement("option");

            option.value = language.iso_639_1;
            option.textContent = language.english_name;

            languageSelect.appendChild(option);

        });

    } catch (error) {

        languageSelect.innerHTML =
            '<option value="">Could not load languages</option>';

        languageResults.textContent = error.message;

    }

}


async function browseLanguageMovies() {

    const language = languageSelect.value;

    if (!language) {

        alert("Please select a language.");
        return;

    }

    languageResults.textContent = "Finding movies...";

    const url =
        "https://api.themoviedb.org/3/discover/movie?with_original_language=" +
        encodeURIComponent(language) +
        "&sort_by=popularity.desc&vote_count.gte=5&language=en-US&page=1";

    try {

        const data = await getMovieData(url);

        languageResults.replaceChildren();

        if (!data.results || data.results.length === 0) {

            languageResults.textContent =
                "No movies found in this language.";

            return;

        }

        displayMovieList(data.results, languageResults);

    } catch (error) {

        languageResults.textContent =
            "Could not load movies: " + error.message;

    }

}


document.getElementById("applyLanguageButton")
    .addEventListener("click", browseLanguageMovies);


// ========================================
// MOVIE CARDS
// ========================================

function displayMovieList(movies, container) {

    movies.forEach(function (movie) {

        createMovieCard(movie, container);

    });

}


function createMovieCard(movie, container) {

    const card = document.createElement("article");
    card.className = "movie-card";

    const poster = document.createElement("img");

    poster.src = posterURL(movie.poster_path);
    poster.alt = movie.title + " poster";
    poster.loading = "lazy";

    const title = document.createElement("h3");
    title.textContent = movie.title || "Untitled movie";

    const rating = document.createElement("p");

    rating.textContent =
        "TMDB Rating: " +
        (movie.vote_average
            ? movie.vote_average.toFixed(1) + "/10"
            : "Not available");

    const release = document.createElement("p");

    release.textContent =
        "Release: " + (movie.release_date || "Not available");


    // Details button
    const detailsButton = document.createElement("button");

    detailsButton.textContent = "View Details";

    detailsButton.addEventListener("click", function () {
        showDetails(movie);
    });


    // OTT button
    const ottButton = document.createElement("button");

    ottButton.textContent = "Where to Watch";

    ottButton.addEventListener("click", function () {
        showOTT(movie);
    });


    // Watchlist button
    const watchlistButton = document.createElement("button");

    watchlistButton.className = "watchlist-card-button";
    watchlistButton.dataset.movieId = movie.id;

    watchlistButton.textContent = isInWatchlist(movie.id)
        ? "Remove from Watchlist"
        : "Add to Watchlist";

    watchlistButton.addEventListener("click", function () {
        toggleWatchlist(movie);
    });


    card.append(
        poster,
        title,
        rating,
        release,
        detailsButton,
        ottButton,
        watchlistButton
    );

    addPersonalRating(movie, card);

    container.appendChild(card);

}


// ========================================
// PERSONAL MOVIE RATING
// ========================================

function addPersonalRating(movie, card) {

    const box = document.createElement("div");
    box.className = "personal-rating";

    const label = document.createElement("p");
    label.textContent = "Your Rating";

    const stars = document.createElement("div");
    stars.className = "star-rating";

    const savedRating = personalRatings[movie.id] || 0;

    const ratingText = document.createElement("p");

    ratingText.textContent = savedRating
        ? "Your rating: " + savedRating + "/5"
        : "Not rated yet";

    for (let value = 1; value <= 5; value++) {

        const star = document.createElement("button");

        star.type = "button";
        star.className = "star-button";
        star.textContent = "★";

        star.classList.toggle("selected", value <= savedRating);

        star.addEventListener("click", function () {

            personalRatings[movie.id] = value;

            localStorage.setItem(
                "moviePersonalRatings",
                JSON.stringify(personalRatings)
            );

            stars.querySelectorAll(".star-button")
                .forEach(function (item, index) {

                    item.classList.toggle("selected", index < value);

                });

            ratingText.textContent =
                "Your rating: " + value + "/5";

        });

        stars.appendChild(star);

    }

    box.append(label, stars, ratingText);

    card.appendChild(box);

}


// ========================================
// SEARCH MOVIES
// ========================================

async function searchMovies() {

    const query = movieInput.value.trim();

    if (!query) {
        alert("Please enter a movie name.");
        return;
    }

    const button = document.getElementById("searchButton");

    button.disabled = true;
    button.textContent = "Searching...";

    searchResults.textContent = "Searching for movies...";

    try {

        const data = await getMovieData(
            "https://api.themoviedb.org/3/search/movie?query=" +
            encodeURIComponent(query)
        );

        searchResults.replaceChildren();

        if (!data.results || data.results.length === 0) {

            searchResults.textContent = "No movies found.";

        } else {

            displayMovieList(data.results, searchResults);
            addSearchToHistory(query);

        }

    } catch (error) {

        searchResults.textContent =
            "Search failed: " + error.message;

    } finally {

        button.disabled = false;
        button.textContent = "Search";

    }

}


document.getElementById("searchButton")
    .addEventListener("click", searchMovies);


movieInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {
        searchMovies();
    }

});


// ========================================
// SEARCH HISTORY
// ========================================

function addSearchToHistory(query) {

    searchHistory = searchHistory.filter(function (item) {

        return item.toLowerCase() !== query.toLowerCase();

    });

    searchHistory.unshift(query);

    searchHistory = searchHistory.slice(0, 8);

    localStorage.setItem(
        "movieSearchHistory",
        JSON.stringify(searchHistory)
    );

    displaySearchHistory();

}


function displaySearchHistory() {

    searchHistoryContainer.replaceChildren();

    if (searchHistory.length === 0) {

        searchHistoryContainer.textContent =
            "No search history yet.";

        return;

    }

    searchHistory.forEach(function (query) {

        const button = document.createElement("button");

        button.className = "history-item";
        button.textContent = query;

        button.addEventListener("click", function () {

            movieInput.value = query;
            searchMovies();

        });

        searchHistoryContainer.appendChild(button);

    });

}


document.getElementById("clearHistoryButton")
    .addEventListener("click", function () {

        searchHistory = [];

        localStorage.removeItem("movieSearchHistory");

        displaySearchHistory();

    });


// ========================================
// MOVIE DETAILS, CAST AND SIMILAR MOVIES
// ========================================

async function showDetails(movie) {

    modalBody.replaceChildren();

    openModal(movieModal);

    const heading = document.createElement("h2");
    heading.textContent = movie.title;

    const loading = document.createElement("p");
    loading.textContent = "Loading movie details...";

    modalBody.append(heading, loading);

    try {

        const [credits, similarData] = await Promise.all([

            getMovieData(
                "https://api.themoviedb.org/3/movie/" +
                movie.id + "/credits?language=en-US"
            ),

            getMovieData(
                "https://api.themoviedb.org/3/movie/" +
                movie.id + "/similar?language=en-US&page=1"
            )

        ]);

        modalBody.replaceChildren();
        modalBody.appendChild(heading);

        const release = document.createElement("p");

        release.textContent =
            "Release Date: " + (movie.release_date || "Not available");

        const rating = document.createElement("p");

        rating.textContent =
            "TMDB Rating: " +
            (movie.vote_average
                ? movie.vote_average.toFixed(1) + "/10"
                : "Not available");

        const overviewHeading = document.createElement("h3");
        overviewHeading.textContent = "Overview";

        const overview = document.createElement("p");
        overview.textContent =
            movie.overview || "No description available.";

        modalBody.append(
            release,
            rating,
            overviewHeading,
            overview
        );


        // Director
        const castHeading = document.createElement("h3");
        castHeading.textContent = "Cast and Crew";

        modalBody.appendChild(castHeading);

        const director = (credits.crew || []).find(function (person) {
            return person.job === "Director";
        });

        const directorText = document.createElement("p");

        directorText.textContent =
            "Director: " + (director ? director.name : "Not available");

        modalBody.appendChild(directorText);


        // Cast members
        const castGrid = document.createElement("div");
        castGrid.className = "cast-grid";

        (credits.cast || []).slice(0, 8).forEach(function (person) {

            const castCard = document.createElement("div");
            castCard.className = "cast-card";

            const image = document.createElement("img");

            image.src = person.profile_path
                ? "https://image.tmdb.org/t/p/w185" + person.profile_path
                : "https://placehold.co/185x220/222222/ffffff?text=No+Image";

            image.alt = person.name || "Cast member";

            const name = document.createElement("p");
            name.className = "actor-name";
            name.textContent = person.name || "Unknown";

            const character = document.createElement("p");
            character.className = "character-name";
            character.textContent = person.character || "Cast";

            castCard.append(image, name, character);

            castGrid.appendChild(castCard);

        });

        if (castGrid.children.length > 0) {
            modalBody.appendChild(castGrid);
        } else {
            const noCast = document.createElement("p");
            noCast.textContent = "Cast information is unavailable.";
            modalBody.appendChild(noCast);
        }


        // Similar movies
        const similarHeading = document.createElement("h3");
        similarHeading.textContent = "Similar Movies";

        modalBody.appendChild(similarHeading);

        const similarGrid = document.createElement("div");
        similarGrid.className = "movie-grid modal-grid";

        const similarMovies = (similarData.results || []).slice(0, 4);

        if (similarMovies.length > 0) {

            displayMovieList(similarMovies, similarGrid);
            modalBody.appendChild(similarGrid);

        } else {

            const noSimilar = document.createElement("p");
            noSimilar.textContent = "No similar movies found.";
            modalBody.appendChild(noSimilar);

        }

    } catch (error) {

        modalBody.replaceChildren(heading);

        const message = document.createElement("p");
        message.textContent = error.message;

        modalBody.appendChild(message);

    }

}


// ========================================
// WHERE TO WATCH - INDIA
// ========================================

async function showOTT(movie) {

    modalBody.replaceChildren();

    openModal(movieModal);

    const heading = document.createElement("h2");
    heading.textContent = "Where to Watch: " + movie.title;

    const loading = document.createElement("p");
    loading.textContent = "Checking OTT availability...";

    modalBody.append(heading, loading);

    try {

        const data = await getMovieData(
            "https://api.themoviedb.org/3/movie/" +
            movie.id + "/watch/providers"
        );

        const india = data.results && data.results.IN;

        modalBody.replaceChildren();
        modalBody.appendChild(heading);

        if (!india) {

            const message = document.createElement("p");
            message.textContent =
                "No availability information for India.";

            modalBody.appendChild(message);
            return;

        }

        const providerTypes = [
            { key: "flatrate", label: "Streaming" },
            { key: "rent", label: "Rent" },
            { key: "buy", label: "Buy" }
        ];

        let found = false;

        providerTypes.forEach(function (type) {

            const providers = india[type.key];

            if (providers && providers.length > 0) {

                found = true;

                const line = document.createElement("p");

                line.textContent =
                    type.label + ": " +
                    providers.map(function (provider) {
                        return provider.provider_name;
                    }).join(", ");

                modalBody.appendChild(line);

            }

        });

        if (!found) {

            const message = document.createElement("p");

            message.textContent =
                "No streaming providers are listed for India.";

            modalBody.appendChild(message);

        }

        if (india.link) {

            const link = document.createElement("a");

            link.href = india.link;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "View provider details";

            modalBody.appendChild(link);

        }

    } catch (error) {

        modalBody.replaceChildren(heading);

        const message = document.createElement("p");
        message.textContent = error.message;

        modalBody.appendChild(message);

    }

}


// ========================================
// TRAILER
// ========================================

async function showTrailer(movie) {

    modalBody.replaceChildren();

    openModal(movieModal);

    const heading = document.createElement("h2");
    heading.textContent = movie.title + " - Trailer";

    const loading = document.createElement("p");
    loading.textContent = "Finding trailer...";

    modalBody.append(heading, loading);

    try {

        const data = await getMovieData(
            "https://api.themoviedb.org/3/movie/" +
            movie.id + "/videos?language=en-US"
        );

        const trailer = (data.results || []).find(function (video) {

            return video.site === "YouTube" &&
                   video.type === "Trailer";

        });

        modalBody.replaceChildren(heading);

        if (trailer) {

            const link = document.createElement("a");

            link.href =
                "https://www.youtube.com/watch?v=" + trailer.key;

            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "Watch trailer on YouTube";

            modalBody.appendChild(link);

        } else {

            const message = document.createElement("p");
            message.textContent = "No trailer is listed for this movie.";

            modalBody.appendChild(message);

        }

    } catch (error) {

        modalBody.replaceChildren(heading);

        const message = document.createElement("p");
        message.textContent = error.message;

        modalBody.appendChild(message);

    }

}


// Hero buttons
document.getElementById("moreDetailsButton")
    .addEventListener("click", function () {

        if (selectedMovie) showDetails(selectedMovie);

    });

document.getElementById("trailerButton")
    .addEventListener("click", function () {

        if (selectedMovie) showTrailer(selectedMovie);

    });

document.getElementById("watchNowButton")
    .addEventListener("click", function () {

        if (selectedMovie) showOTT(selectedMovie);

    });


// ========================================
// WATCHLIST
// ========================================

function isInWatchlist(movieId) {

    return watchlist.some(function (movie) {
        return movie.id === movieId;
    });

}


function toggleWatchlist(movie) {

    if (isInWatchlist(movie.id)) {

        watchlist = watchlist.filter(function (item) {
            return item.id !== movie.id;
        });

    } else {

        watchlist.push(movie);

    }

    localStorage.setItem(
        "movieWatchlist",
        JSON.stringify(watchlist)
    );

    displayWatchlist();
    refreshWatchlistButtons();

}


function displayWatchlist() {

    watchlistGrid.replaceChildren();

    if (watchlist.length === 0) {

        watchlistGrid.textContent =
            "No movies added to your watchlist yet.";

        return;

    }

    displayMovieList(watchlist, watchlistGrid);

}


function refreshWatchlistButtons() {

    document.querySelectorAll(".watchlist-card-button")
        .forEach(function (button) {

            const movieId = Number(button.dataset.movieId);

            button.textContent = isInWatchlist(movieId)
                ? "Remove from Watchlist"
                : "Add to Watchlist";

        });

}


// ========================================
// INITIAL PAGE SETUP
// ========================================

displaySearchHistory();

displayWatchlist();

loadTrendingMovies();

loadUpcomingMovies();

loadGenres();

loadLanguages();
