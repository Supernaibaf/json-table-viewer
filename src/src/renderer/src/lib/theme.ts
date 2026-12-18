export type ThemePreference = "system" | "light" | "dark";

const storageKey = "theme";

interface ThemeEnvironment {
  root: Pick<Element, "classList">;
  media: Pick<MediaQueryList, "matches" | "addEventListener">;
  storage: () => Pick<Storage, "getItem" | "setItem">;
}

export function createThemeController({ root, media, storage }: ThemeEnvironment) {
  let preference: ThemePreference = "system";
  try {
    const saved = storage().getItem(storageKey);
    if (saved === "system" || saved === "light" || saved === "dark") preference = saved;
  } catch (error) {
    console.warn("Could not read the theme preference:", error);
  }

  function applyTheme() {
    root.classList.toggle("dark", preference === "dark" || (preference === "system" && media.matches));
  }

  applyTheme();
  media.addEventListener("change", () => {
    if (preference === "system") applyTheme();
  });

  return {
    getPreference: () => preference,
    setPreference(next: ThemePreference) {
      preference = next;
      applyTheme();
      try {
        storage().setItem(storageKey, next);
      } catch (error) {
        console.warn("Could not save the theme preference:", error);
      }
    },
  };
}
