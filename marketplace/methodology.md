# AI Marketplace Index methodology

Version 1.0.0 · Reference assessment 17 December 2026 · Publication pending

## Scope

The index covers consumer-accessible AI services and coding assistants with ready-to-use interfaces. Enterprise contracts, developer-only inference APIs and self-hosted infrastructure are outside this edition.

## General usefulness

The supplied design reference contains three weighted contributions. Capacity is scored from 0 to 4, breadth from 0 to 3 and task completion from 0 to 3. Add the three contributions for a score out of 10.

For future assessments collected on a 0–10 scale, the equivalent calculation is 0.4 × capacity + 0.3 × breadth + 0.3 × completion. The reference values already include these weights.

The chart sorts by monthly USD reference price, then ascending general score within each price and access group. Recurring free access comes first. Zero-price trials, legacy and unconfirmed access are marked separately. Paid plans follow ascending reference prices.

## Separate dimensions

Specialist excellence requires category-specific tests. The specialist view lists suggested criteria and available source notes. No specialist scores have been measured.

Measured productivity requires timed, repeatable tasks and a recorded baseline. Subscription value depends on cost and the individual’s needs. Both remain unmeasured.

## Evidence and uncertainty

The 17 December design reference is illustrative and has no benchmark provenance. The plan review dataset records official source links, checked dates, observed monthly prices where available, access types, allowances and reset information. Matched means the named monthly price matched the reviewed source. Partial means evidence was incomplete. Conflict records a difference from the reference. Legacy identifies retired or restricted access.

Entitlements, regional access, taxes, promotions and monthly versus annual billing can vary. Unknown allowances remain explicitly unknown. The reference price drives the chart ordering, with observed differences shown in the plan details. Provider evidence does not establish the editorial score.

See [provider source notes](sources.html), the [versioned dataset](data/marketplace.v1.json), [provider guides](data/provider-guides.v1.json) and [plan reviews](data/plan-reviews.v1.json). The original [reference CSV](data/design-reference-2026-12-17.csv) remains unchanged.

## Future assessments

Record task definitions, date, region, plan, evidence links, observed results and assessor. Keep historical snapshots under a versioned data directory. Use the same published scoring rules for every comparable plan. Any AI-assisted extraction requires human review and cannot change the grading rules.

Propose improvements through the [project issue tracker](https://github.com/PopeKael/wazza-garage/issues) with the plan, region, date, official source and a reproducible task. Explain how the proposed rule applies consistently across comparable plans.
