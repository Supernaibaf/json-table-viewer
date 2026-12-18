import assert from "node:assert/strict";
import test, { describe, mock } from "node:test";
import { createThemeController } from "./theme.ts";

function createEnvironment(saved: string | null = null, systemDark = false) {
  const values = new Map<string, string>();
  if (saved !== null) values.set("theme", saved);
  const media = new EventTarget() as EventTarget & { matches: boolean };
  media.matches = systemDark;
  const classes = new Set<string>();
  const root = {
    classList: {
      toggle(name: string, force: boolean) {
        if (force) classes.add(name);
        else classes.delete(name);
        return force;
      },
    },
  };
  const storage = () => ({
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  });
  return {
    media,
    root,
    storage,
    isDark: () => classes.has("dark"),
    changeSystem(dark: boolean) {
      media.matches = dark;
      media.dispatchEvent(new Event("change"));
    },
  };
}

describe("createThemeController", () => {
  test("defaults to the system appearance and follows changes", () => {
    const env = createEnvironment(null, true);
    const controller = createThemeController(env);
    assert.equal(controller.getPreference(), "system");
    assert.equal(env.isDark(), true);
    env.changeSystem(false);
    assert.equal(env.isDark(), false);
    env.changeSystem(true);
    assert.equal(env.isDark(), true);
  });

  test("persists manual choices, ignores system changes, and can return to system", () => {
    const env = createEnvironment(null, true);
    const controller = createThemeController(env);
    controller.setPreference("light");
    assert.equal(env.isDark(), false);
    env.changeSystem(false);
    env.changeSystem(true);
    assert.equal(env.isDark(), false);
    const restoredLight = createEnvironment(env.storage().getItem("theme"), true);
    assert.equal(createThemeController(restoredLight).getPreference(), "light");
    assert.equal(restoredLight.isDark(), false);

    controller.setPreference("dark");
    env.changeSystem(false);
    assert.equal(env.isDark(), true);
    assert.equal(env.storage().getItem("theme"), "dark");
    const restoredDark = createEnvironment(env.storage().getItem("theme"), false);
    assert.equal(createThemeController(restoredDark).getPreference(), "dark");
    assert.equal(restoredDark.isDark(), true);
    controller.setPreference("system");
    assert.equal(env.isDark(), false);
    env.changeSystem(true);
    assert.equal(env.isDark(), true);
    assert.equal(env.storage().getItem("theme"), "system");
  });

  test("uses system for an invalid saved value and continues if storage fails", () => {
    const env = createEnvironment("invalid", true);
    assert.equal(createThemeController(env).getPreference(), "system");
    assert.equal(env.isDark(), true);

    const warning = mock.method(console, "warn", () => {});
    try {
      const controller = createThemeController({
        ...env,
        storage: () => {
          throw new Error("storage unavailable");
        },
      });
      controller.setPreference("light");
      assert.equal(env.isDark(), false);
      assert.equal(warning.mock.callCount(), 2);
    } finally {
      warning.mock.restore();
    }
  });
});
