import { useState, useEffect } from "react";
import "./App.css";

// Enter your OMDb API key here
const API_KEY = "441dbe7c";

const API_URL = "https://www.omdbapi.com/";

function App() {

  const [search, setSearch] = useState("");
  const [movies, setMovies] = useState([]);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("favorites")) || [];
    } catch {
      return [];
    }
  });

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [showFavorites, setShowFavorites] = useState(false);

  // Save Favorites in LocalStorage
  useEffect(() => {
    localStorage.setItem(
      "favorites",
      JSON.stringify(favorites)
    );
  }, [favorites]);

  // Search Movies
  const searchMovies = async (pageNumber = 1) => {

    if (!search.trim()) {
      setError("Please enter a movie name.");
      return;
    }

    try {

      setLoading(true);
      setError("");
      setShowFavorites(false);

      const response = await fetch(
        `${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(search)}&type=movie&page=${pageNumber}`
      );

      const data = await response.json();

      if (data.Response === "True") {

        setMovies(data.Search);
        setTotalResults(Number(data.totalResults));
        setPage(pageNumber);

      } else {

        setMovies([]);
        setTotalResults(0);
        setError(data.Error || "No movies found.");

      }

    } catch (err) {

      setError("Unable to connect to the movie API.");

      setMovies([]);

    } finally {

      setLoading(false);

    }

  };

  // View Movie Details
  const viewDetails = async (imdbID) => {

    try {

      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}?apikey=${API_KEY}&i=${imdbID}&plot=full`
      );

      const data = await response.json();

      if (data.Response === "True") {

        setSelectedMovie(data);

      } else {

        setError(data.Error || "Unable to load movie details.");

      }

    } catch (err) {

      setError("Unable to load movie details.");

    } finally {

      setLoading(false);

    }

  };

  // Add or Remove Favorite
  const toggleFavorite = (movie) => {

    const alreadyFavorite = favorites.some(
      item => item.imdbID === movie.imdbID
    );

    if (alreadyFavorite) {

      setFavorites(
        favorites.filter(
          item => item.imdbID !== movie.imdbID
        )
      );

    } else {

      setFavorites([...favorites, movie]);

    }

  };

  // Check Favorite
  const isFavorite = (imdbID) => {

    return favorites.some(
      movie => movie.imdbID === imdbID
    );

  };

  // Show Favorites
  const displayFavorites = () => {

    setShowFavorites(true);
    setMovies(favorites);
    setError("");
    setSelectedMovie(null);
    setTotalResults(favorites.length);

  };

  // Show Search Results
  const displaySearch = () => {

    setShowFavorites(false);
    setMovies([]);
    setError("");
    setTotalResults(0);

  };

  // Pagination
  const totalPages = Math.ceil(totalResults / 10);

  const nextPage = () => {

    if (page < totalPages) {
      searchMovies(page + 1);
    }

  };

  const previousPage = () => {

    if (page > 1) {
      searchMovies(page - 1);
    }

  };

  return (

    <div className="app">

      {/* Header */}

      <header className="header">

        <h1>🎬 Movie Explorer</h1>

        <p>Discover Movies, Ratings and Details</p>

      </header>

      <main className="container">

        {/* Search Section */}

        <section className="search-section">

          <h2>Search Your Favourite Movies</h2>

          <div className="search-box">

            <input
              type="text"
              placeholder="Enter movie name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  searchMovies(1);
                }
              }}
            />

            <button onClick={() => searchMovies(1)}>
              🔍 Search
            </button>

          </div>

          <div className="navigation">

            <button
              className={!showFavorites ? "active" : ""}
              onClick={displaySearch}
            >
              All Movies
            </button>

            <button
              className={showFavorites ? "active" : ""}
              onClick={displayFavorites}
            >
              ❤️ Favorites ({favorites.length})
            </button>

          </div>

        </section>

        {/* Loading */}

        {loading && (

          <div className="loading">
            <h2>⏳ Loading Movies...</h2>
          </div>

        )}

        {/* Error */}

        {!loading && error && (

          <div className="error">
            <h3>{error}</h3>
          </div>

        )}

        {/* Empty Favorites */}

        {!loading && showFavorites && favorites.length === 0 && (

          <div className="empty">
            <h2>❤️ No Favourite Movies</h2>
            <p>Add movies to your favourites to see them here.</p>
          </div>

        )}

        {/* Movie Results */}

        {!loading && !error && movies.length > 0 && (

          <>

            <h2 className="result-heading">

              {showFavorites
                ? "❤️ Your Favourite Movies"
                : `🎥 Search Results (${totalResults})`}

            </h2>

            <div className="movie-grid">

              {movies.map(movie => (

                <div className="movie-card" key={movie.imdbID}>

                  <img
                    src={
                      movie.Poster !== "N/A"
                        ? movie.Poster
                        : "https://placehold.co/300x450?text=No+Poster"
                    }
                    alt={movie.Title}
                    className="poster"
                  />

                  <div className="movie-info">

                    <h3>{movie.Title}</h3>

                    <p>📅 {movie.Year}</p>

                    <p>🎬 {movie.Type}</p>

                    <div className="movie-buttons">

                      <button
                        onClick={() => viewDetails(movie.imdbID)}
                      >
                        View Details
                      </button>

                      <button
                        className="favorite-btn"
                        onClick={() => toggleFavorite(movie)}
                      >
                        {isFavorite(movie.imdbID)
                          ? "❤️"
                          : "🤍"}
                      </button>

                    </div>

                  </div>

                </div>

              ))}

            </div>

            {/* Pagination */}

            {!showFavorites && totalPages > 1 && (

              <div className="pagination">

                <button
                  onClick={previousPage}
                  disabled={page === 1}
                >
                  Previous
                </button>

                <span>
                  Page {page} of {totalPages}
                </span>

                <button
                  onClick={nextPage}
                  disabled={page === totalPages}
                >
                  Next
                </button>

              </div>

            )}

          </>

        )}

        {/* Movie Details Modal */}

        {selectedMovie && (

          <div
            className="modal-overlay"
            onClick={() => setSelectedMovie(null)}
          >

            <div
              className="modal"
              onClick={(e) => e.stopPropagation()}
            >

              <button
                className="close-btn"
                onClick={() => setSelectedMovie(null)}
              >
                ✕
              </button>

              <div className="details-content">

                <img
                  src={
                    selectedMovie.Poster !== "N/A"
                      ? selectedMovie.Poster
                      : "https://placehold.co/300x450?text=No+Poster"
                  }
                  alt={selectedMovie.Title}
                />

                <div className="details-info">

                  <h2>{selectedMovie.Title}</h2>

                  <p>
                    <strong>Year:</strong> {selectedMovie.Year}
                  </p>

                  <p>
                    <strong>Genre:</strong> {selectedMovie.Genre}
                  </p>

                  <p>
                    <strong>Director:</strong> {selectedMovie.Director}
                  </p>

                  <p>
                    <strong>Actors:</strong> {selectedMovie.Actors}
                  </p>

                  <p>
                    <strong>Runtime:</strong> {selectedMovie.Runtime}
                  </p>

                  <p>
                    <strong>Language:</strong> {selectedMovie.Language}
                  </p>

                  <p>
                    <strong>Released:</strong> {selectedMovie.Released}
                  </p>

                  <p className="rating">
                    ⭐ IMDb Rating: {selectedMovie.imdbRating}
                    /10
                  </p>

                  <h3>Movie Plot</h3>

                  <p className="plot">
                    {selectedMovie.Plot}
                  </p>

                  <button
                    className="favorite-detail"
                    onClick={() => toggleFavorite(selectedMovie)}
                  >
                    {isFavorite(selectedMovie.imdbID)
                      ? "❤️ Remove from Favorites"
                      : "🤍 Add to Favorites"}
                  </button>

                </div>

              </div>

            </div>

          </div>

        )}

      </main>

      {/* Footer */}

      <footer>

        <p>
          © 2026 Movie Explorer | Developed using React.js and OMDb API
        </p>

      </footer>

    </div>

  );

}

export default App;