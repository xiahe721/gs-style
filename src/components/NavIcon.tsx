import { createElement } from "react";
import type { ReactNode } from "react";

/**
 * MDUI 图标以自定义元素形式提供，需要先在 main.tsx 中导入。
 * 这里维护有限的图标列表，避免页面直接拼接图标元素名。
 */
const ICONS: Record<string, ReactNode> = {
  dashboard: createElement("mdui-icon-dashboard", { slot: "icon" }),
  widgets: createElement("mdui-icon-widgets", { slot: "icon" }),
  settings: createElement("mdui-icon-settings", { slot: "icon" }),
};

export function NavIcon({ name }: { name: string }) {
  return ICONS[name] ?? null;
}
