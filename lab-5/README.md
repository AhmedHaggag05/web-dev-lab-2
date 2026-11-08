# Lab 5: React Movie Watch List

A small React app for recording watched movies, adding reviews, and giving each movie a star rating. Implements the movie task on page 39; the comments interface on page 40 is separate.

## Run the app

Dependencies are already installed in this workspace. On this computer, you can run:

```bash
bash lab-5/start.sh
```

Run that command from the main web development labs folder. If your terminal is already inside `lab-5`, use `bash start.sh`. The launcher uses your normal Node installation or the runtime bundled with Codex.

For a fresh copy on another computer:

Install Node.js 22.12 or newer, then open a terminal in `lab-5`:

```bash
npm install
npm run dev
```

Open the local address printed by Vite. Unlike the previous labs, do not open `index.html` directly: Vite handles JSX and resolves React imports.

If you use pnpm, run `pnpm install --frozen-lockfile` and `pnpm dev` instead. The included `pnpm-lock.yaml` records the verified dependency versions.

To generate the production files, run `npm run build`; they appear in `dist/`. To serve that build locally, run `npm run preview`.

## Controls and scope

- Enter a movie title, then click **Add movie** or press Enter.
- Choose a rating from 1 to 5. The matching number of star emojis appears underneath.
- Write a review in the movie's text area. It updates immediately; no separate Save button is needed.
- Click **Remove** to delete a movie and its review/rating.
- Blank and whitespace-only titles are rejected. Titles are limited to 120 characters and reviews to 1,000 characters.
- Movies start unrated, and reviews are optional. Different entries can have the same title because every entry has its own ID.
- The list starts empty. All data stays in memory and resets when you refresh. No API, database, or account is required.

The lab does not specify a rating range or persistence. This implementation uses a conventional five-star scale and session-only state to keep the React concepts simple.

## Files

- `index.html`: provides the root element and loads the React entry point.
- `src/main.jsx`: the components, state, event handlers, and JSX.
- `src/styles.css`: the responsive layout, colors, and focus styles.
- `package.json`: React/Vite dependencies and run/build commands.
- `pnpm-lock.yaml`: resolved dependency versions.
- `.gitignore`: excludes dependencies and generated build output.
- `start.sh`: convenient launcher for this computer.
- `pnpm-workspace.yaml`: permits the esbuild installation step when using pnpm.

## How the React code works

Read `src/main.jsx` starting with `App`, then the smaller components it renders.

### 1. App owns the movie data

`useState([])` starts with an empty array. Every movie is an object with four properties: `id`, `title`, `review`, and `rating`. A rating of `0` means not rated yet. `crypto.randomUUID()` gives each entry a stable ID.

The shared data lives in `App` because multiple controls need to update it. Calling `setMovies` tells React to render the UI using the new array. We do not manually create or delete DOM nodes.

### 2. MovieForm handles input

`MovieForm` has its own `title` and `error` state. Its input uses `value` and `onChange`, so the displayed value comes from state; this is a controlled input.

Submitting calls `event.preventDefault()` to stop the browser from reloading the page. `trim()` removes surrounding whitespace. A valid title is passed to the parent's `onAdd` callback, and the input is cleared.

### 3. Props connect the components

`App` passes each movie and the callback functions to `MovieCard` as props. `MovieCard` passes the movie and rating callback to `StarRating`. Destructuring in the function parameters gives convenient names to those props.

Data flows from parent to child. A child requests a change by calling a function received from its parent. It does not modify the movie prop directly.

### 4. Adding, removing, and updating create new arrays

- Adding uses `[...previousMovies, movie]` to copy the old entries and append the new one.
- Removing uses `filter()` to keep every movie except the one with the matching ID.
- Editing reviews and ratings uses `map()` to replace the matching movie with a copied object such as `{ ...movie, review }`.

Each setter receives a function of the previous state. That ensures an update is based on the latest movie array. React state is treated as immutable: we create replacement arrays/objects instead of changing existing ones.

### 5. JSX renders the collection

`movies.map()` turns every movie into a `MovieCard`. `key={movie.id}` helps React identify the same movie across additions, edits, and removals. The key is stable and is not the array position.

A conditional expression shows either the empty state or the list. The displayed movie count comes directly from `movies.length`, so it cannot drift away from the actual array.

### 6. StarRating is reusable

`[1, 2, 3, 4, 5].map()` creates five radio options. Their shared name groups the options for one movie; that name includes the movie ID to keep other movies independent. `checked` comes from the movie's current rating, and `onChange` calls the parent's rating handler.

`'⭐'.repeat(movie.rating)` produces the visible emoji rating. The radio controls also work with the keyboard, and the numeric rating gives a text equivalent to the emojis.

### 7. Styling stays separate

JSX uses `className` to connect elements to CSS. The stylesheet is imported once at the top of `main.jsx`. There is no raw HTML injection; movie titles and reviews are handled as text.

## What to tell the TA

"I built the watch list with React function components. App owns the array of movies. MovieForm handles the new title, MovieCard displays one movie, and StarRating handles the rating choices. I pass data and callbacks through props. Adding uses spread syntax, removing uses filter, and editing uses map to create updated state. React updates the screen when state changes. The star display uses repeat, and the list resets when the page is refreshed."

## Demo checklist

1. Try adding an empty title and a spaces-only title; both should show an error.
2. Add two movies. Check that the count is two and the title input clears.
3. Write different reviews and ratings for each movie. Changes to one must not affect the other.
4. Change a rating from 5 to 1 and check that the emoji count changes.
5. Add two entries with the same title; remove one and confirm the other remains unchanged.
6. Remove all movies and check that the empty state returns.
7. Use Tab and the arrow keys to operate the form and rating choices.
8. Refresh and confirm the session-only list resets.

## References

- [React Quick Start](https://react.dev/learn): components, props, JSX, state, events, and list rendering.
- [Updating arrays in state](https://react.dev/learn/updating-arrays-in-state): immutable array updates.
- [Vite guide](https://vite.dev/guide/): development server and production build.

