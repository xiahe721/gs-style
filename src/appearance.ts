import { setColorScheme, setTheme } from "mdui";

export type ThemePreference = "light" | "dark" | "auto";

/**
 * 主题色只在这里定义。其余样式一律通过 MDUI design token 取色，
 * 这样切换预设时，MDUI 会自动生成整套浅色/深色语义色。
 */
export const COLOR_PRESETS = [
  { id: "indigo", label: "靛蓝", hex: "#6750a4" },
  { id: "blue", label: "蓝色", hex: "#0061a4" },
  { id: "teal", label: "青绿色", hex: "#006a60" },
  { id: "rose", label: "玫红", hex: "#984061" },
  { id: "amber", label: "琥珀", hex: "#795900" },
] as const;

export type ColorPresetId = (typeof COLOR_PRESETS)[number]["id"];

export type Appearance = {
  theme: ThemePreference;
  colorId: ColorPresetId;
};

export const DEFAULT_APPEARANCE: Appearance = {
  theme: "auto",
  colorId: "indigo",
};

/**
 * 换一个应用时请同时修改前缀，避免与同域下的旧应用共用偏好。
 */
const STORAGE_KEY_THEME = "app-template.theme";
const STORAGE_KEY_COLOR = "app-template.color";

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // 隐私模式或存储被禁用时，外观仍在本页内存中生效。
  }
}

export function findColorPreset(id: string | null | undefined) {
  return (
    COLOR_PRESETS.find((preset) => preset.id === id) ??
    COLOR_PRESETS.find((preset) => preset.id === DEFAULT_APPEARANCE.colorId)!
  );
}

export function readAppearance(): Appearance {
  const storedTheme = readStorage(STORAGE_KEY_THEME);
  const theme: ThemePreference =
    storedTheme === "light" || storedTheme === "dark" || storedTheme === "auto"
      ? storedTheme
      : DEFAULT_APPEARANCE.theme;
  return {
    theme,
    colorId: findColorPreset(readStorage(STORAGE_KEY_COLOR)).id,
  };
}

export function applyAppearance(appearance: Appearance) {
  const preset = findColorPreset(appearance.colorId);
  setColorScheme(preset.hex);
  setTheme(appearance.theme);
  writeStorage(STORAGE_KEY_THEME, appearance.theme);
  writeStorage(STORAGE_KEY_COLOR, preset.id);
}

/**
 * 必须在 React 挂载前调用，避免首屏先显示浅色再变为深色。
 */
export function initializeAppearance() {
  applyAppearance(readAppearance());
}
