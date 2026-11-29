# Open questions — HI defaults used

Per the master prompt's DRIVER, human input items are never asked during this run. Each default used is logged here for confirmation after the run.

| HI | Default used | What the human should confirm |
| --- | --- | --- |
| HI-1 | no — Cloudflare Web Analytics is not enabled; its hosts removed from CSP and no analytics script added | If Web Analytics was switched on in the Cloudflare dashboard, add the beacon hosts back in `public/_headers` after the run. |
| HI-9 | no — Google Analytics and the consent banner removed | If GA must stay, revert Phase 1 step 1.3 and add its hosts back to the CSP. |
| HI-2 | `2026-10-19` from `git log -1 --format=%cs -- src/data`; labeled "data last changed", never "reviewed" | Confirm this is the date you want shown as the last data change. |
| HI-8 | keep both duplicate games with distinct titles and self-canonicals | If you prefer a merge, say so; the old slugs can then 301 to the kept pages. |
| HI-3 | no cadence — `meta.json.cadence = "none"`; all "monthly / next update" promises removed | Confirm you do not want a published update schedule. |
| HI-5 | exact text: "The per-game reference points are modeled estimates maintained by the site owner. Their individual sources are not published yet." | If you can publish the sources, replace this paragraph with a sourced one. |
| HI-6 | "The RunFps editor"; one person runs the site; no Person JSON-LD, no invented bio or email | If you want a named byline or bio, supply the exact wording. |
| HI-7 | yes — derive one pseudo-GPU per distinct iGPU family present in `cpus.json.igpuScore`, using that score and labeling it as derived from CPU data | Confirm you are happy with derived entries; no family absent from the data will be added. |
| HI-4 | no measured CSV — `src/data/measured.json` stays empty; the import pipeline is built but no measured rows are created | When you have your own test runs, use `docs/MEASURING.md` and `npm run import:measured`. |
