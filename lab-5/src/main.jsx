import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

function MovieForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError('Enter a movie title first.');
      return;
    }

    onAdd(trimmedTitle);
    setTitle('');
    setError('');
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <label htmlFor="movie-title">What did you watch?</label>
      <div className="input-row">
        <input
          id="movie-title"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setError('');
          }}
          maxLength={120}
          placeholder="e.g. Interstellar"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'title-error' : undefined}
        />
        <button className="primary" type="submit">Add movie</button>
      </div>
      <p id="title-error" className="error" role="alert">{error}</p>
    </form>
  );
}

function StarRating({ movie, onRate }) {
  return (
    <fieldset className="rating">
      <legend>Rating for {movie.title}</legend>
      <div className="rating-options">
        {[1, 2, 3, 4, 5].map((value) => (
          <label className="rating-choice" key={value}>
            <input
              type="radio"
              name={`rating-${movie.id}`}
              value={value}
              checked={movie.rating === value}
              onChange={() => onRate(movie.id, value)}
            />
            <span>{value}<span aria-hidden="true"> ★</span><span className="sr-only"> out of 5 stars</span></span>
          </label>
        ))}
      </div>
      <p className="rating-result" aria-live="polite">
        {movie.rating === 0 ? 'Not rated yet' : (
          <>
            <span aria-hidden="true">{'⭐'.repeat(movie.rating)}</span>
            <span className="rating-number">{movie.rating} / 5<span className="sr-only"> stars</span></span>
          </>
        )}
      </p>
    </fieldset>
  );
}

function MovieCard({ movie, onRemove, onReview, onRate }) {
  return (
    <li className="movie-card">
      <div className="movie-heading">
        <h3>{movie.title}</h3>
        <button
          className="remove"
          type="button"
          aria-label={`Remove ${movie.title}`}
          onClick={() => onRemove(movie.id)}
        >Remove</button>
      </div>
      <StarRating movie={movie} onRate={onRate} />
      <label htmlFor={`review-${movie.id}`}>Your review</label>
      <textarea
        id={`review-${movie.id}`}
        value={movie.review}
        onChange={(event) => onReview(movie.id, event.target.value)}
        maxLength={1000}
        rows={3}
        placeholder="What did you think of this movie?"
        aria-describedby={`review-hint-${movie.id}`}
      />
      <p className="review-hint" id={`review-hint-${movie.id}`}>Review updates as you type.</p>
    </li>
  );
}

function App() {
  const [movies, setMovies] = useState([]);
  const [message, setMessage] = useState('');

  function addMovie(title) {
    const movie = { id: crypto.randomUUID(), title, review: '', rating: 0 };
    setMovies((previousMovies) => [...previousMovies, movie]);
    setMessage(`Added ${title}.`);
  }

  function removeMovie(id) {
    const movie = movies.find((item) => item.id === id);
    setMovies((previousMovies) => previousMovies.filter((item) => item.id !== id));
    setMessage(`Removed ${movie.title}.`);
  }

  function updateReview(id, review) {
    setMovies((previousMovies) => previousMovies.map((movie) => (
      movie.id === id ? { ...movie, review } : movie
    )));
  }

  function updateRating(id, rating) {
    setMovies((previousMovies) => previousMovies.map((movie) => (
      movie.id === id ? { ...movie, rating } : movie
    )));
  }

  return (
    <main className="watchlist-app">
      <header>
        <p className="eyebrow"><span aria-hidden="true">◉</span> THE MOVIE JOURNAL</p>
        <h1>Watched it.<br /><span>What did you think?</span></h1>
        <p className="subtitle">A little space for the movies you watch and the stories that stay with you.</p>
      </header>

      <MovieForm onAdd={addMovie} />
      <p className="status sr-only" role="status">{message}</p>

      <section aria-labelledby="collection-heading">
        <div className="collection-heading">
          <h2 id="collection-heading">Your watch list</h2>
          <span className="count">{movies.length} {movies.length === 1 ? 'movie' : 'movies'}</span>
        </div>
        {movies.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">🎬</span>
            <h3>Your next review starts here.</h3>
            <p>Add a movie above, give it some stars, and leave your thoughts.</p>
          </div>
        ) : (
          <ul className="movie-list">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onRemove={removeMovie}
                onReview={updateReview}
                onRate={updateRating}
              />
            ))}
          </ul>
        )}
      </section>

      <footer>For this visit only. Refreshing the page clears your list.</footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
