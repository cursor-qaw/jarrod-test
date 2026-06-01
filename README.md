# jarrod-test

Jarrod's test repo to practice GH interactions.

## Tetris

A simple browser-based Tetris game built with plain HTML, CSS, and JavaScript — no build step or dependencies required.

### How to play

1. Open `index.html` in any modern web browser.
   - Or serve the folder locally: `python3 -m http.server 8000` then visit <http://localhost:8000>.
2. Click **Start** and use the controls below.

### Controls

| Key | Action |
| --- | --- |
| `←` / `→` | Move left / right |
| `↓` | Soft drop |
| `↑` or `X` | Rotate clockwise |
| `Z` | Rotate counter-clockwise |
| `Space` | Hard drop |
| `P` | Pause / resume |

### Scoring

- 1 line: 40 × level
- 2 lines: 100 × level
- 3 lines: 300 × level
- 4 lines (Tetris): 1200 × level
- Soft drop: +1 per row, hard drop: +2 per row
- Level (and falling speed) increases every 10 lines cleared.

### Files

- `index.html` — markup and layout.
- `style.css` — styling.
- `tetris.js` — game logic and rendering.
