# Automated Grow Show — 6Phene Grow OS

Interactive **cannabis cultivation configurator** for planning grows at scale: plant counts (1–100), strain database, space and tent layout, lifecycle schedules, environment and VPD, nutrients, automation (including Home Assistant concepts), harvest and cure, DIY builds, Canadian bill of materials, and legal reference (Canada).

**Live site (GitHub Pages):** [https://kissmeh02.github.io/Automated-Grow-Show/](https://kissmeh02.github.io/Automated-Grow-Show/)

**Repository:** [https://github.com/kissmeh02/Automated-Grow-Show](https://github.com/kissmeh02/Automated-Grow-Show)

## Notion

For Notion embeds and bookmarks, the app exposes Open Graph meta tags (`og:title`, `og:description`, `og:type`, `og:url`, `og:image`). The footer includes a **Notion** link — replace `NOTION_DOC_URL` in `index.html` with your public Notion page URL if you maintain documentation there.

## Stack

- Static HTML + CSS + ES modules (no build step for the site)
- Node.js unit tests (`node --experimental-vm-modules`)

## Development

```bash
npm test
```

## License / disclaimer

Educational reference only. Comply with all applicable federal, provincial, and municipal laws. Verify current regulations at authoritative sources (e.g. [canada.ca/cannabis](https://www.canada.ca/en/health-canada/services/drugs-medication/cannabis.html)).
