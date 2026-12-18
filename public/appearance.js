// Runs before CSS or app startup. System changes never touch the game tree.
(() => {
  const key = "fragment.appearance";
  const modes = ["system", "dark", "light"];
  const media = matchMedia("(prefers-color-scheme: dark)");
  let mode = "system";
  try {
    const saved = localStorage.getItem(key);
    if (modes.includes(saved)) mode = saved;
  } catch { /* Storage is optional in private browsing. */ }
  function apply() {
    const theme = mode === "system" ? (media.matches ? "dark" : "light") : mode;
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.appearance = mode;
    document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#0c0d12" : "#f4f3ee";
  }
  window.setFragmentAppearance = value => {
    if (!modes.includes(value)) return;
    mode = value;
    try { localStorage.setItem(key, mode); } catch { /* Use session preference. */ }
    apply();
  };
  media.addEventListener("change", apply);
  apply();
})();
