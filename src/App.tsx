import { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { itemForPage, pageFromPath, pathForPage } from "./app/navigation";
import type { PageId } from "./app/navigation";
import {
  applyAppearance,
  DEFAULT_APPEARANCE,
  readAppearance,
} from "./appearance";
import type { ColorPresetId, ThemePreference } from "./appearance";
import { ComponentsPage } from "./pages/components/ComponentsPage";
import { OverviewPage } from "./pages/overview/OverviewPage";
import { SettingsPage } from "./pages/settings/SettingsPage";
import { AppShell } from "./shell/AppShell";
import { useAppChrome } from "./shell/useAppChrome";

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [appearance, setAppearance] = useState(readAppearance);
  const chrome = useAppChrome(location.pathname);
  const page = pageFromPath(location.pathname);
  const pageTitle = itemForPage(page).title;

  useEffect(() => {
    applyAppearance(appearance);
  }, [appearance]);

  function go(next: PageId) {
    navigate(pathForPage(next));
    // 移动端点击当前页时路由不变，仍要主动收起抽屉。
    chrome.closeDrawer();
  }

  return (
    <AppShell
      page={page}
      pageTitle={pageTitle}
      appearance={appearance}
      chrome={chrome}
      onNavigate={go}
      onColorChange={(colorId: ColorPresetId) =>
        setAppearance((current) => ({ ...current, colorId }))
      }
      onThemeChange={(theme: ThemePreference) =>
        setAppearance((current) => ({ ...current, theme }))
      }
      onOpenSettings={() => go("settings")}
    >
      <Routes>
        <Route
          path="/"
          element={<OverviewPage onOpenComponents={() => go("components")} />}
        />
        <Route path="/components" element={<ComponentsPage />} />
        <Route
          path="/settings"
          element={
            <SettingsPage
              appearance={appearance}
              onThemeChange={(theme) =>
                setAppearance((current) => ({ ...current, theme }))
              }
              onColorChange={(colorId) =>
                setAppearance((current) => ({ ...current, colorId }))
              }
              onResetAppearance={() => setAppearance(DEFAULT_APPEARANCE)}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export default App;
