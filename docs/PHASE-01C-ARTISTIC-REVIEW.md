# Phase 01C artistic review

## Review boundary

The development branch `codex/phase-01b` contains the Phase 01B checkpoint and the Phase 01C changes. This is the independent artistic review milestone. Production publication, merging into the production branch and deployment to RUN remain outside this phase.

## Preview

Run `npm test`, `npm run build` and `npm run preview` from the repository root. Open [the review workspace](http://127.0.0.1:8086/docs/phase-01c-preview.html). Select a page and the available, 375 px, 768 px or 1280 px viewport. The separate-page link opens the selected page at the browser's full width. The preview uses Python's local static server and requires no additional packages or services.

## Visual direction

The shared graphite, bronze and warm-white palette draws on the original workshop imagery. The homepage retains the dimensional instrument illustration. Original workshop photography supplies the hero and supporting backgrounds, while dark overlays keep the text readable. Shared navigation, type, spacing and controls carry through the marketplace, methodology, source register and preserved workshop archive.

Review the following areas together.

- Homepage — assess the hero image, text contrast, instrument, section rhythm and calls to action.
- Marketplace — inspect bar readability, the fixed 0–10 scale, the distinct segment patterns, horizontal navigation, filters and comparison cards.
- Methodology and provider sources — assess the reading rhythm, evidence labels and links back to the index.
- Workshop archive — inspect navigation, retained content and media controls at each width.
- Across pages — check focus visibility, contrast, spacing, image cropping and narrow-screen overflow. Record specific page, viewport and suggested adjustment for each finding.

## Chart and accessibility

Each bar stacks capacity up to 4, breadth up to 3 and task completion up to 3. Segment heights use the same 0–10 scale throughout. Shading and patterns provide depth and distinguish the contributions. Hover or keyboard focus opens a compact information panel. Escape dismisses it. Selecting a bar by click, touch or keyboard updates the persistent detail and comparison areas. Up to three plans can be compared.

Recurring free access is listed first by ascending score. Trials, legacy and unconfirmed access are labelled separately. Paid plans follow ascending reference monthly USD prices and ascending scores within each price group. Reference prices remain visible alongside observed differences.

## Evidence and scoring

The 47 reference plans retain the original editorial scores. The sum of the three contributions is general usefulness. The [published methodology](../marketplace/methodology.html) explains the formula, limitations and how to propose improvements. The [source register](../marketplace/sources.html) records official links, observed prices where available, allowances, reset information and uncertainty. Provider facts and editorial scores have separate evidence requirements.

The portable inputs are `marketplace/data/marketplace.v1.json`, `provider-guides.v1.json` and `plan-reviews.v1.json`. The original reference CSV remains preserved. Edit the inputs, run the build, then test and review the generated pages. Keep historical snapshots when introducing a new assessment version. Regional eligibility, taxes, promotions and unpublished allowances still require confirmation before relying on a subscription price or entitlement.

## Validation and recovery

`npm test` checks data integrity, scoring and stack totals, sorting and filters, popup placement and evidence coverage. Browser review covered desktop interaction, keyboard selection, comparison, and the responsive page layouts at mobile and tablet widths. Physical touchscreen hardware and an independent artistic sign-off remain outstanding.

Use `git log` to identify the Phase 01C commit. To undo the milestone on a development branch, use `git revert <phase-01c-commit>` after checking the working tree and preserving unrelated changes. Rebuild and retest the reverted state. Deployment and production rollback require a separately approved release procedure.
