// Tab history carries only a Guest Solo working copy. It never authorizes a result or reward.
const key = "fragmentSolo";
export function readSoloDraft() {
  const draft = history.state?.[key];
  return draft?.version === 1 ? draft : null;
}
export function saveSoloDraft(draft) {
  try {
    history.replaceState({ ...history.state, [key]: draft && { ...draft, version: 1 } }, "");
  } catch { /* Browsers can limit history writes. Gameplay continues in memory. */ }
}
