import { createElement, useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { BRAND } from "../app/brand";
import { NAV_ITEMS } from "../app/navigation";
import type { PageId } from "../app/navigation";
import type { ColorPresetId, ThemePreference } from "../appearance";
import { NavIcon } from "../components/NavIcon";
import {
  AccountButton,
  ColorPresetMenu,
  DocsButton,
  ThemeModeMenu,
} from "./AppMenus";
import type { AppChrome } from "./useAppChrome";

export type AppearanceState = {
  theme: ThemePreference;
  colorId: ColorPresetId;
};

type TopBarActionsProps = {
  appearance: AppearanceState;
  onColorChange: (colorId: ColorPresetId) => void;
  onThemeChange: (theme: ThemePreference) => void;
  onOpenSettings: () => void;
};

function TopBarActions({
  appearance,
  onColorChange,
  onThemeChange,
  onOpenSettings,
}: TopBarActionsProps) {
  return (
    <div className="top-bar-actions">
      <DocsButton />
      <ColorPresetMenu colorId={appearance.colorId} onSelect={onColorChange} />
      <ThemeModeMenu theme={appearance.theme} onSelect={onThemeChange} />
      <AccountButton onOpen={onOpenSettings} />
    </div>
  );
}

/**
 * 应用外壳只负责“框架”：侧边栏、顶部应用栏、移动抽屉、主题入口。
 * 页面内容通过 children 注入，壳层不感知业务数据。
 */
export function AppShell({
  page,
  pageTitle,
  appearance,
  chrome,
  children,
  onNavigate,
  onColorChange,
  onThemeChange,
  onOpenSettings,
}: {
  page: PageId;
  pageTitle: string;
  appearance: AppearanceState;
  chrome: AppChrome;
  children: ReactNode;
  onNavigate: (page: PageId) => void;
  onColorChange: (colorId: ColorPresetId) => void;
  onThemeChange: (theme: ThemePreference) => void;
  onOpenSettings: () => void;
}) {
  const menuButtonRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLElement | null>(null);
  const {
    drawerOpen,
    drawerCollapsed,
    isScrolled,
    scrollRef,
    appBarRef,
    mobileAppBarRef,
    openDrawer,
    closeDrawer,
    toggleCollapse,
  } = chrome;

  // 打开移动抽屉时把焦点送进抽屉，关闭后归还给菜单按钮。
  useEffect(() => {
    if (!drawerOpen) return;
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : menuButtonRef.current;
    const frame = window.requestAnimationFrame(() =>
      closeButtonRef.current?.focus(),
    );
    return () => {
      window.cancelAnimationFrame(frame);
      previous?.focus();
    };
  }, [drawerOpen]);

  const navigationItems = NAV_ITEMS.map((item) => (
    <mdui-list-item
      key={item.id}
      active={page === item.id}
      aria-current={page === item.id ? "page" : undefined}
      onClick={() => onNavigate(item.id)}
      title={item.label}
    >
      <NavIcon name={item.icon} />
      <span className="nav-label">{item.label}</span>
    </mdui-list-item>
  ));

  const topBarActions = (
    <TopBarActions
      appearance={appearance}
      onColorChange={onColorChange}
      onThemeChange={onThemeChange}
      onOpenSettings={onOpenSettings}
    />
  );

  return (
    <div className={`app-shell${drawerCollapsed ? " drawer-collapsed" : ""}`}>
      <aside className="desktop-drawer" aria-label="主导航">
        <div className="drawer-brand">
          <mdui-avatar label={BRAND.avatarLabel}>
            {createElement("mdui-icon-widgets")}
          </mdui-avatar>
          <div className="brand-copy">
            <b>{BRAND.name}</b>
            <span>{BRAND.tagline}</span>
          </div>
        </div>
        <mdui-divider />
        <mdui-list>{navigationItems}</mdui-list>
        <div className="drawer-footer">
          <mdui-button-icon
            aria-label={drawerCollapsed ? "展开导航栏" : "收起导航栏"}
            title={drawerCollapsed ? "展开导航栏" : "收起导航栏"}
            onClick={toggleCollapse}
          >
            {createElement(drawerCollapsed ? ChevronRight : ChevronLeft, {
              size: 20,
            })}
          </mdui-button-icon>
        </div>
      </aside>

      <div className="app-content-region">
        <mdui-top-app-bar
          ref={appBarRef}
          className={`desktop-app-bar${isScrolled ? " is-scrolled" : ""}`}
          variant="small"
        >
          {isScrolled && (
            <mdui-top-app-bar-title>{pageTitle}</mdui-top-app-bar-title>
          )}
          <div className="app-bar-spacer" />
          {topBarActions}
        </mdui-top-app-bar>

        <mdui-layout className="app-layout">
          <mdui-top-app-bar
            ref={mobileAppBarRef}
            className={`mobile-app-bar${isScrolled ? " is-scrolled" : ""}`}
            variant="small"
          >
            <mdui-button-icon
              ref={menuButtonRef}
              aria-label="打开导航菜单"
              aria-expanded={drawerOpen}
              onClick={openDrawer}
            >
              {createElement("mdui-icon-menu")}
            </mdui-button-icon>
            {isScrolled && (
              <mdui-top-app-bar-title>{pageTitle}</mdui-top-app-bar-title>
            )}
            <div className="app-bar-spacer" />
            {topBarActions}
          </mdui-top-app-bar>

          <button
            type="button"
            className={`mobile-drawer-backdrop${drawerOpen ? " is-open" : ""}`}
            aria-label="关闭导航菜单"
            aria-hidden={!drawerOpen}
            tabIndex={drawerOpen ? 0 : -1}
            onClick={closeDrawer}
          />

          <aside
            className={`mobile-navigation-drawer${drawerOpen ? " is-open" : ""}`}
            aria-label="主导航"
            aria-hidden={!drawerOpen}
          >
            <div className="drawer-brand">
              <mdui-avatar label={BRAND.avatarLabel}>
                {createElement("mdui-icon-widgets")}
              </mdui-avatar>
              <div className="brand-copy">
                <b>{BRAND.name}</b>
                <span>{BRAND.tagline}</span>
              </div>
              <mdui-button-icon
                ref={closeButtonRef}
                className="mobile-drawer-close"
                aria-label="关闭导航菜单"
                title="关闭导航菜单"
                onClick={closeDrawer}
              >
                {createElement(X, { size: 20 })}
              </mdui-button-icon>
            </div>
            <mdui-divider />
            <mdui-list>{navigationItems}</mdui-list>
            <div className="drawer-footer drawer-footer-meta">
              <span>MDUI 2 · React 18 · TypeScript</span>
            </div>
          </aside>

          <mdui-layout-main
            id="app-scroll"
            className="app-main app-scroll"
            ref={scrollRef}
          >
            {children}
          </mdui-layout-main>
        </mdui-layout>
      </div>
    </div>
  );
}
