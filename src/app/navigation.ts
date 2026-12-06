export type PageId = "overview" | "components" | "settings";

export type NavItem = {
  id: PageId;
  label: string;
  /** MDUI icon 名，用于 NavIcon 的图标名列表。 */
  icon: string;
  path: string;
  /** 页面顶部大标题与滚动状态下的 app bar 标题共用这一份文案。 */
  title: string;
};

/**
 * 导航是唯一的路由与页面标题来源。新增页面时先修改这里，再添加页面模块。
 */
export const NAV_ITEMS: NavItem[] = [
  {
    id: "overview",
    label: "概览",
    icon: "dashboard",
    path: "/",
    title: "项目概览",
  },
  {
    id: "components",
    label: "组件",
    icon: "widgets",
    path: "/components",
    title: "组件与样式",
  },
  {
    id: "settings",
    label: "设置",
    icon: "settings",
    path: "/settings",
    title: "设置",
  },
];

export function pageFromPath(pathname: string): PageId {
  const normalized = pathname.replace(/^\/+/, "").replace(/\/+$/, "");
  const item = NAV_ITEMS.find(
    (candidate) => candidate.path.replace(/^\/+/, "") === normalized,
  );
  return item?.id ?? "overview";
}

export function itemForPage(page: PageId): NavItem {
  return NAV_ITEMS.find((item) => item.id === page) ?? NAV_ITEMS[0];
}

export function pathForPage(page: PageId): string {
  return itemForPage(page).path;
}
