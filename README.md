# ankushy961-lang.github.io

Portfolio of Ankush Yadav. Four shipped products (two of them client projects) and two concept builds, each with a demo you can run.

Live: https://ankushy961-lang.github.io/

## What is here

- `index.html`, `studio.html`, `studio.css`, `studio.js`: the site. Static, no build step.
- `showcase.css`, `showcase.js`, `devices.css`, `shots/`: the in-page product demos.
- `case-studies/`, `solutions/`: one page per product and per service.
- `blog/`: writing, plain static HTML sharing the site's tokens.
- `favicon.svg`, `apple-touch-icon.png`, `og.png`: icons and the social card.
- `robots.txt`, `sitemap.xml`, `llms.txt`: search and answer-engine files.

## Run locally

Any static server works:

```
python -m http.server 8765
```

Then open http://localhost:8765/

## Adding a day's concept mockups

The "Concept mockups" section in `index.html` (id `mockups`) lists the daily concept reels, newest first.

1. Make a 360x640 WebP poster for each reel and save it as `shots/mk-<slug>.webp` (the reel's cover, or a frame with the app on screen).
2. In `index.html`, find the comment `MOCKUPS: newest first` and paste one `<li class="mk-i">` per reel right under it, copying an existing card. Change the YouTube link, the poster file, the name, the one-line description, and the `<time>` date.
3. Keep the label "Concept mockup · sample data" on every card. These are never client work.
4. Commit and push to `main`. GitHub Pages publishes in a minute or two.

## Notes

- Dark theme first, light theme designed to the same standard. The toggle in the dock remembers your choice.
- Reduced-motion users get a still page with every demo still usable.
- The background field steps its own quality down if frames drop.

© 2026 Ankush Yadav
