import { versionedStorage } from "../../lib/versioned-storage";

export const themeKey = "eisena:preferences:appearance";
export const themeVersion = 1;
export const themes = ["light", "green"] as const;
export type Theme = (typeof themes)[number];
export const defaultTheme: Theme = "light";

export function isTheme(value: unknown): value is Theme {
  return themes.some((theme) => theme === value);
}

export function themeStorage(
  getStorage: () => Pick<Storage, "getItem" | "setItem">,
) {
  return versionedStorage<Theme>({
    key: themeKey,
    version: themeVersion,
    accepts: isTheme,
    fallback: defaultTheme,
    storage: getStorage,
  });
}
