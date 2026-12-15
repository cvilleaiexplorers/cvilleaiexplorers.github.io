# Cville AI Explorers website

The site at <https://www.cvaiex.org/>. It's plain static HTML, CSS and JavaScript in `site/`, with no build step. Open `site/index.html` in a browser to preview it.

The design combines pieces of the entries in the September 2026 AI Design Bake-Off, mainly Blue Ridge at Dusk. See the [showcase](https://www.cvaiex.org/cvaiex-events/2026-09-design-bakeoff/showcase/).

## Deploying

Every push to `main` publishes `site/` to the `gh-pages` branch through `.github/workflows/deploy.yml`. The workflow also runs once a day, and can be started by hand from the Actions tab.

GitHub Pages lets browsers cache files for 10 minutes. The pages load `site.css` and `page.js` with a `?v=` date tag, so a returning visitor never gets new HTML with an old stylesheet or script. When you change either file, change the tag on every page that loads it.

## Next meetup

The next-meetup card reads `site/assets/next-meetup.js`. Before each deploy, the workflow runs `scripts/fetch_next_meetup.py`. It downloads the Charlottesville Technologists calendar feed from Meetup, keeps the soonest upcoming event whose title contains "Cville AI Explorers", and rewrites that file. If the download fails, the committed file is deployed as is. Once the saved event has started, the page shows "TBA" until a newer one is posted.

To refresh it locally (Python standard library only):

```powershell
uv run scripts/fetch_next_meetup.py
uv run scripts/test_fetch_next_meetup.py
```

## Past meetups

`site/assets/meetups.js` holds the archive, newest first. The first three entries become the home page's recent-meetup cards, and `site/past-meetups.html` lists them all. After each meetup, add it at the top of that list by hand.
