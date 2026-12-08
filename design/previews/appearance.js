"use strict";

const appearance = (() => {
  const key = "eisena.appearance";
  const root = document.documentElement;
  try {
    root.dataset.appearance = localStorage.getItem(key) === "green" ? "green" : "light";
  } catch {
    root.dataset.appearance = "light";
  }

  return {
    isGreen: () => root.dataset.appearance === "green",
    toggle() {
      const next = this.isGreen() ? "light" : "green";
      try {
        localStorage.setItem(key, next);
        root.dataset.appearance = next;
        return true;
      } catch {
        root.dataset.appearance = "light";
        return false;
      }
    },
  };
})();
