# Frontend performance check

Target page: `/league/standings`. Build and serve the production frontend against the same API/database before each run, then record Lighthouse Performance and LCP in separate `baseline/` and `after/` reports. Keep the device profile, browser, URL, API, and dataset fixed.

The league workspace previously appended each match to a club's played-match list by copying the whole array on every insertion, making that grouping quadratic in the number of played matches. It now appends to a mutable accumulator array. Deployment is complete separately, but this workspace has no deployed frontend URL and Lighthouse is not installed, so no before/after scores are claimed here.
