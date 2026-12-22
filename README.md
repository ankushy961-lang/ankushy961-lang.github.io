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

## Adding a demo

The "Working demos" section in `index.html` (id `mockups`) shows one card per demo. Each card opens `demos/<name>.html`. The reels stay on YouTube and Instagram only.

1. Add the demo page to `demos/` (source and tests: growth-stack, `projects/portfolio/demos/batch1`).
2. Copy an existing `<li class="mk-i">`, change the cover `shots/mk-<name>.webp`, the name, the line of text and the link.
3. Keep "Working demo · sample data" on every card. These are never client work.
4. Add the page to `demos/index.html` and `sitemap.xml`.

## Notes

- Dark theme first, light theme designed to the same standard. The toggle in the dock remembers your choice.
- Reduced-motion users get a still page with every demo still usable.
- The background field steps its own quality down if frames drop.

© 2026 Ankush Yadav
