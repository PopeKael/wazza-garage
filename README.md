# Garage Alchemy

Exploring artificial intelligence, one practical question at a time.

**No smoke. No mirrors.**

Garage Alchemy is a practical workshop for exploring AI, automation and human–AI collaboration. The website uses static HTML, CSS, JavaScript and JSON.

## Local review

With Node.js and Python available:

```powershell
npm test
npm run build
npm run preview
```

Open [the local homepage](http://127.0.0.1:8086/) or [the responsive review workspace](http://127.0.0.1:8086/docs/phase-01c-preview.html). The [AI Workshop](http://127.0.0.1:8086/ai/) and [marketplace](http://127.0.0.1:8086/marketplace/) are separate sections. No package installation is required. Run the build after editing the datasets to regenerate the static table, evidence pages and workshop instrument, and to refresh shared navigation.

## Structure

- `index.html` — original Garage Alchemy workshop, including projects, films and community links
- `ai/index.html` — AI Workshop introduction and practical guides
- `site-assets/` — shared styling and the data-driven instrument illustration
- `marketplace/` — interactive index, versioned data, methodology and source notes
- `marketplace/data/marketplace.v1.json` — reference plans and provisional scores
- `marketplace/data/provider-guides.v1.json` and `plan-reviews.v1.json` — portable provider guides and evidence records
- `workshop-archive.html` — compatibility redirect to the main workshop, preserving fragments when JavaScript is enabled
- `style.css` — original workshop styling
- `assets/` and `images/` — existing brand and workshop imagery
- `scripts/` — local validation and static page generation
- `docs/PHASE-01B-REVIEW.md` — review brief, deployment guidance and limitations
- `docs/PHASE-01C-ARTISTIC-REVIEW.md` — current review brief and release boundaries
- `compose.yaml` — existing Apache preview configuration

## Project status

The original workshop is the principal landing page. The AI Workshop and marketplace share the site navigation. Marketplace scores remain provisional editorial inputs. Provider evidence records distinguish matched prices, partial checks, conflicts and legacy access. Publication is pending review.

The original handover and journal remain available in the repository as historical records. Integration is confined to the development branch. The public site and RUN environment remain unchanged.

## Licence

Website source code is released under the [MIT License](LICENSE). Written content, branding and visual assets may have separate usage terms.

## Community

Join [Wazza’s Garage on Discord](https://discord.gg/PFENZwaqZy) or visit [Garage Alchemy on YouTube](https://www.youtube.com/@pope_kael).

## Help and community

Please [open an Issue](https://github.com/PopeKael/wazza-garage/issues) to report a website problem or suggest a practical workshop improvement. Include the page URL, browser and reproduction steps. Do not submit private information or credentials.

Optional workshop support is available through [Buy Me a Coffee](https://buymeacoffee.com/warrengerdes) and [Patreon](https://www.patreon.com/c/chanyawazza).

Explore [Wazza’s QCam](https://github.com/PopeKael/wazzas-qcam), a free Android teleprompter and camera app, or [download version 1.0.0](https://github.com/PopeKael/wazzas-qcam/releases/tag/v1.0.0).
