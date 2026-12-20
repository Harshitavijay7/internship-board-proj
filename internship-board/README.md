# Responsive Internship Board

An accessible internship listing interface built with plain HTML, CSS and JavaScript (no framework).

**Live preview:** `PASTE-YOUR-GITHUB-PAGES-LINK-HERE`

## Features
- Reusable internship card data (`data.js`) rendered by one card function
- Search by title, company or skill, plus Domain and Work-mode filters
- Loading, empty and error states (test the error state with `?error=1` at the end of the URL)
- Keyboard support: skip link, `/` focuses search, `Esc` clears search, visible focus outlines
- Form labels, `aria-live` result count, `aria-pressed` Save buttons
- Responsive layout: 1 column (mobile), 2 columns (tablet), 3 columns (desktop)

## Screenshots
| Desktop | Tablet | Mobile |
|---|---|---|
| ![Desktop](screenshots/desktop.png) | ![Tablet](screenshots/tablet.png) | ![Mobile](screenshots/mobile.png) |

| Empty state | Error state |
|---|---|
| ![Empty](screenshots/empty.png) | ![Error](screenshots/error.png) |

## Run locally
Open `index.html` in your browser. No build step needed.

## Project structure
```
index.html   page structure
styles.css   responsive styles
data.js      internship records
app.js       rendering, filters, states, keyboard
screenshots/ README images
```
