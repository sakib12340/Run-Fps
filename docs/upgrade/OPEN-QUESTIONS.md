# Open questions — HI defaults used

Per the master prompt's DRIVER, human input items are never asked during this run. Each default used is logged here for confirmation after the run.

| HI | Default used | What the human should confirm |
| --- | --- | --- |
| HI-1 | no — Cloudflare Web Analytics is not enabled; its hosts removed from CSP and no analytics script added | If Web Analytics was switched on in the Cloudflare dashboard, add the beacon hosts back in `public/_headers` after the run. |
| HI-9 | no — Google Analytics and the consent banner removed | If GA must stay, revert Phase 1 step 1.3 and add its hosts back to the CSP. |
| HI-2 | `2026-10-19` from `git log -1 --format=%cs -- src/data`; labeled "data last changed", never "reviewed" | Confirm this is the date you want shown as the last data change. |
| HI-8 | keep both duplicate games with distinct titles and self-canonicals | If you prefer a merge, say so; the old slugs can then 301 to the kept pages. |
