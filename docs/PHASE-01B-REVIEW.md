# Phase 01B local review

## Design intent

The homepage leads with the AI Index and practical starting points. The graphite surfaces, bronze accents, instrument drawing and compact labels reference a working workshop. The original homepage is retained in workshop-archive.html with its existing stylesheet and click-to-load video controls.

The homepage instrument is generated from five records in the reference dataset. The chart uses patterns, plan labels and numerical values alongside colour. Project cards use a shared markup and styling pattern.

## Review brief

Assess the homepage at desktop, tablet and mobile widths. Consider the hierarchy of the headline, instrument preview and primary action. Check whether the bronze accents, text contrast and spacing remain legible. Review the marketplace with keyboard navigation, horizontal chart scrolling and comparison selections. Evaluate the specialist view and the non-JavaScript table.

## Development

Run npm test to validate the dataset and scoring logic. Run npm run build after editing the data to regenerate the public table, source notes and homepage instrument. Run npm run preview and open http://127.0.0.1:8086/. Node and Python are development tools only. The published files require a static HTTP server.

Open http://127.0.0.1:8086/docs/phase-01b-preview.html for the responsive review workspace. It offers homepage, marketplace and archive previews at adjustable widths.

## Validation recorded on 17 December 2026

- Five automated tests passed, covering the 47 reference rows, scoring, ordering, filters and invalid data.
- Local links resolved and the sitemap and instrument SVG parsed as XML.
- The internal browser displayed the homepage and marketplace. Plan selection, search and specialist mode worked.
- The review workspace displayed the homepage at 375 px and the marketplace at 375 px and 768 px.
- A full accessibility audit, screen-reader session and external video playback remain outstanding.

## Release procedure for a later authorised phase

Resolve the existing GitHub divergence and the pre-existing compose.yaml modification before merging. Review source verification, region and billing details before publishing. Back up affected RUN files outside the document root. Deploy only the approved static files and navigation changes using an explicit file list. Keep private documentation and development tools outside the public document root. Check the public homepage, marketplace assets, JSON, table and existing video links. No new container is planned.

The proposed static release includes index.html, workshop-archive.html, style.css, site-assets/, marketplace/, robots.txt and sitemap.xml. Existing assets/ and images/ remain in place. Review the actual file list and server configuration before deployment. The review workspace, scripts, repository metadata and historical conversation records are excluded.

## Rollback

Restore the backed-up homepage and affected files. Remove newly introduced marketplace files using the reviewed release list. Recheck the public site and record the restored revision. No production changes are authorised in Phase 01B.

## Known limits

Reference scores are illustrative. Regional availability, complete entitlements and some prices remain unverified. Source matches identify only names and prices observed on provider pages. Specialist excellence, measured productivity and subscription value have no measured scores. The local baseline is behind GitHub by three commits. The pre-existing Compose change remains untouched. No automatic updates or provider API calls are implemented.
