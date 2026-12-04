import React from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import "mdui";
import "mdui/mdui.css";
import "@mdui/icons/dashboard.js";
import "@mdui/icons/widgets.js";
import "@mdui/icons/settings.js";
import "@mdui/icons/palette.js";
import "@mdui/icons/light-mode.js";
import "@mdui/icons/dark-mode.js";
import "@mdui/icons/brightness-auto.js";
import "@mdui/icons/check.js";
import "@mdui/icons/menu.js";
import "@mdui/icons/person.js";
import "@mdui/icons/menu-book--outlined.js";
import "@mdui/icons/add.js";
import "@mdui/icons/arrow-forward.js";
import "@mdui/icons/refresh.js";
import "@mdui/icons/filter-list.js";
import "@mdui/icons/open-in-new.js";
import "./styles.css";
import { initializeAppearance } from "./appearance";
import App from "./App";

// 先应用持久化的主题，再挂载 React，避免首屏闪烁。
initializeAppearance();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
