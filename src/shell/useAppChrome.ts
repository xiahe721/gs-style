import { useEffect, useRef, useState } from "react";

const MOBILE_QUERY = "(max-width: 960px)";

function isMobileViewport() {
  return window.matchMedia(MOBILE_QUERY).matches;
}

/**
 * 壳层交互状态：抽屉、折叠、滚动后的标题收纳。
 * 页面模块不应重复实现这些行为，也不需要知道断点数值。
 */
export function useAppChrome(pathname: string) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerCollapsed, setDrawerCollapsed] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const scrollRef = useRef<HTMLElement | null>(null);
  const appBarRef = useRef<HTMLElement | null>(null);
  const mobileAppBarRef = useRef<HTMLElement | null>(null);
  const viewportIsMobile = useRef(isMobileViewport());

  useEffect(() => {
    const scrollElement = scrollRef.current;
    if (!scrollElement) return;

    const updateScrollState = () => {
      const mobile = isMobileViewport();
      const appBar = mobile ? mobileAppBarRef.current : appBarRef.current;
      if (!appBar) return;

      const title =
        scrollElement.querySelector<HTMLElement>(".page > .heading h2") ??
        document.querySelector<HTMLElement>(".page > .heading h2");
      if (!title) {
        setIsScrolled(false);
        return;
      }

      // 页头标题滚入 app bar 下方时逐渐透明，完全被遮住后换成 app bar 标题。
      const titleRect = title.getBoundingClientRect();
      const appBarBottom = appBar.getBoundingClientRect().bottom;
      const height = Math.max(titleRect.height, 1);
      const visibleHeight = Math.max(
        0,
        titleRect.bottom - Math.max(titleRect.top, appBarBottom),
      );
      const visibleRatio = Math.min(1, visibleHeight / height);
      title.style.opacity = String(visibleRatio);
      const titleIsCovered =
        titleRect.top < appBarBottom && visibleRatio <= 0.08;
      setIsScrolled((current) =>
        current === titleIsCovered ? current : titleIsCovered,
      );
    };

    scrollElement.addEventListener("scroll", updateScrollState, {
      passive: true,
    });
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    updateScrollState();
    return () => {
      scrollElement.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [pathname]);

  useEffect(() => {
    const title = document.querySelector<HTMLElement>(".page > .heading h2");
    if (title) title.style.opacity = "1";
    if (isMobileViewport()) {
      window.scrollTo(0, 0);
    } else if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    setIsScrolled(false);
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_QUERY);
    const syncToViewport = () => {
      const mobile = mediaQuery.matches;
      if (mobile === viewportIsMobile.current) return;
      viewportIsMobile.current = mobile;
      setDrawerOpen(false);
      if (mobile) setDrawerCollapsed(false);
    };
    mediaQuery.addEventListener("change", syncToViewport);
    window.addEventListener("resize", syncToViewport);
    return () => {
      mediaQuery.removeEventListener("change", syncToViewport);
      window.removeEventListener("resize", syncToViewport);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [drawerOpen]);

  return {
    drawerOpen,
    drawerCollapsed,
    isScrolled,
    scrollRef,
    appBarRef,
    mobileAppBarRef,
    openDrawer: () => setDrawerOpen(true),
    closeDrawer: () => setDrawerOpen(false),
    toggleCollapse: () => setDrawerCollapsed((collapsed) => !collapsed),
  };
}

export type AppChrome = ReturnType<typeof useAppChrome>;
