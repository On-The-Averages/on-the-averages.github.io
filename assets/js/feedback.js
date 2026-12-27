// Playtest feedback client. The UI talks only to createFeedbackClient(); the
// adapter decides where feedback goes. The MVP ships ONLY a local mock
// adapter: nothing leaves the browser tab. A future adapter (e.g. a small
// moderated endpoint) implements the same `submit(entry)` contract.

export const REACTIONS = Object.freeze({
  fun: { label: 'Fun', icon: '★' },
  confusing: { label: 'Confusing', icon: '?' },
  frustrating: { label: 'Frustrating', icon: '!' },
  bug: { label: 'Found a bug', icon: '⚑' },
});

/** Mock adapter: keeps entries in memory for this page view only. */
export function localMockAdapter() {
  const entries = [];
  return {
    kind: 'local-mock',
    entries,
    async submit(entry) {
      entries.push(entry);
      return { ok: true, stored: 'this page only' };
    },
  };
}

export function createFeedbackClient({ adapter = localMockAdapter() } = {}) {
  return {
    adapter,
    async submit({ gameId, buildVersion, reaction }) {
      if (!(reaction in REACTIONS)) return { ok: false, error: 'unknown reaction' };
      if (typeof gameId !== 'string' || !gameId) return { ok: false, error: 'missing game' };
      // Deliberately no free text, names, contact details or identifiers.
      const entry = { gameId, buildVersion: buildVersion || 'unknown', reaction };
      try {
        return await adapter.submit(entry);
      } catch {
        return { ok: false, error: 'could not save feedback' };
      }
    },
  };
}
