// Build flags. The committed value MUST stay false (a unit test enforces it).
// scripts/build-review.mjs writes a copy with REVIEW_BUILD = true into
// dist/review/ for private, access-controlled review hosting only.
export const REVIEW_BUILD = false;

// The "How did it feel?" buttons are a prototype: taps are not sent anywhere.
// Keep this false until a real, privacy-reviewed collection service exists.
export const FEEDBACK_ENABLED = false;

// The visit counter's address, ending in /c. Empty means nothing is counted.
// Before setting it: services/visit-counter/README.md and docs/privacy.md.
export const COUNT_URL = 'https://ota-visit-counter.kwipert.workers.dev/c';

// Whether the public build lets search engines list the site. Kyle's call (yes, 2026-12-29).
export const SEARCH_LISTED = true;
