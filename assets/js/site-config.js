// Build flags. The committed value MUST stay false (a unit test enforces it).
// scripts/build-review.mjs writes a copy with REVIEW_BUILD = true into
// dist/review/ for private, access-controlled review hosting only.
export const REVIEW_BUILD = false;

// The "How did it feel?" buttons are a prototype: taps are not sent anywhere.
// Keep this false until a real, privacy-reviewed collection service exists.
export const FEEDBACK_ENABLED = false;
