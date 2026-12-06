import { createElement } from "react";
import { BRAND } from "../app/brand";
import { COLOR_PRESETS, findColorPreset } from "../appearance";
import type { ColorPresetId, ThemePreference } from "../appearance";
import { ThemeIcon } from "../components/ThemeIcon";

const THEME_LABELS: Record<ThemePreference, string> = {
  light: "浅色模式",
  dark: "深色模式",
  auto: "跟随系统",
};

export function DocsButton() {
  if (!BRAND.docsUrl) return null;
  return (
    <mdui-button-icon
      aria-label="打开文档（新窗口）"
      title="文档"
      className="top-bar-icon"
      onClick={() =>
        window.open(BRAND.docsUrl, "_blank", "noopener,noreferrer")
      }
    >
      {createElement("mdui-icon-menu-book--outlined")}
    </mdui-button-icon>
  );
}

export function ColorPresetMenu({
  colorId,
  onSelect,
}: {
  colorId: ColorPresetId;
  onSelect: (colorId: ColorPresetId) => void;
}) {
  const active = findColorPreset(colorId);
  return (
    <mdui-dropdown placement="bottom-end">
      <mdui-button-icon
        slot="trigger"
        aria-label={`选择主题色，当前为${active.label}`}
        title="主题色"
        className="top-bar-icon"
      >
        {createElement("mdui-icon-palette")}
      </mdui-button-icon>
      <mdui-menu>
        <mdui-menu-item disabled>主题色</mdui-menu-item>
        {COLOR_PRESETS.map((preset) => (
          <mdui-menu-item key={preset.id} onClick={() => onSelect(preset.id)}>
            <span
              slot="icon"
              className="color-swatch"
              style={{ backgroundColor: preset.hex }}
            />
            {preset.label}
            {colorId === preset.id && (
              <span slot="end-icon">{createElement("mdui-icon-check")}</span>
            )}
          </mdui-menu-item>
        ))}
      </mdui-menu>
    </mdui-dropdown>
  );
}

export function ThemeModeMenu({
  theme,
  onSelect,
}: {
  theme: ThemePreference;
  onSelect: (theme: ThemePreference) => void;
}) {
  return (
    <mdui-dropdown placement="bottom-end">
      <mdui-button-icon
        slot="trigger"
        aria-label={`切换主题模式，当前为${THEME_LABELS[theme]}`}
        title="主题模式"
        className="top-bar-icon"
      >
        <ThemeIcon theme={theme} />
      </mdui-button-icon>
      <mdui-menu>
        {(["light", "dark", "auto"] as const).map((value) => (
          <mdui-menu-item key={value} onClick={() => onSelect(value)}>
            {value === "light"
              ? createElement("mdui-icon-light-mode", { slot: "icon" })
              : value === "dark"
                ? createElement("mdui-icon-dark-mode", { slot: "icon" })
                : createElement("mdui-icon-brightness-auto", { slot: "icon" })}
            {THEME_LABELS[value]}
            {theme === value && (
              <span slot="end-icon">{createElement("mdui-icon-check")}</span>
            )}
          </mdui-menu-item>
        ))}
      </mdui-menu>
    </mdui-dropdown>
  );
}

/**
 * 模板没有认证，头像只作为账户入口的占位。
 * 接入登录后，将它替换为账户下拉菜单，或直接链接到账户页。
 */
export function AccountButton({ onOpen }: { onOpen: () => void }) {
  return (
    <mdui-button-icon
      aria-label="账户设置"
      title="账户设置"
      className="account-trigger"
      onClick={onOpen}
    >
      <mdui-avatar label={BRAND.accountName}>
        {createElement("mdui-icon-person")}
      </mdui-avatar>
    </mdui-button-icon>
  );
}
