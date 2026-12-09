/* global document, localStorage */
(() => {
  const { key, version, themes } = document.currentScript.dataset;
  try {
    const stored = localStorage.getItem(key);
    const record = stored === null ? null : JSON.parse(stored);
    if (
      record?.version === Number(version) &&
      themes.split(" ").includes(record.value)
    ) {
      document.documentElement.dataset.appearance = record.value;
    }
  } catch {
    // The light appearance declared in the HTML remains in effect.
  }
})();
