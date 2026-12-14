# EE 370 Notes

Visual, interactive lesson notes for EE 370 (Electromagnetics, Fall 2026), published with GitHub Pages.

- `index.html` is the course map: every page in learning order.
- `notes/<slug>/index.html` is one page per lecture, review, animation or cheat sheet.
- `assets/lesson.css` and `assets/lesson.js` are the shared stylesheet and lesson engine used by the newer lessons. Older pages are self-contained.

Everything is static HTML. To preview locally, open `index.html` in a browser, or run:

```bash
python3 -m http.server 8000
```

Pages load fonts from Google Fonts and maths from MathJax or KaTeX on a CDN, so they need a network connection to render equations.
