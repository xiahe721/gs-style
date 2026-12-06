# 架构与开发约定

本文件说明模板的分层、依赖方向和状态保存位置。目标是让添加页面、接入接口和迁移旧页面都有明确的位置，不增加额外的封装层。

## 1. 目标和不包含的内容

**目标**

- 外壳（侧边栏、app bar、主题、响应式）只实现一次。
- 每个页面可以单独开发、删除和迁移。
- 所有视觉值来自 MDUI token。
- 新项目可以直接运行，存量项目可以按页接入。

**不包含的内容**

- 不提供业务领域模型、后端、认证实现。
- 不限定数据请求库和 UI 框架。
- 模板不包含 GearSense 的工作流或数据集交互。

## 2. 分层

```text
main.tsx
  └─ Provider（QueryClient、Router）
       └─ App.tsx（外观状态、路由配置、chrome 状态）
            └─ shell/（AppShell、AppMenus、useAppChrome）
                 └─ pages/（页面内容、查询、局部状态）
                      ├─ components/（基础展示组件）
                      ├─ features/（可选的跨页面功能）
                      └─ api/（共享请求入口）
app/（导航、品牌、格式化等不含 UI 的应用配置）
appearance.ts（主题预设与持久化）
styles.css（全局布局与组件规则）
```

### 职责表

| 目录 | 负责 | 不承担的职责 |
| --- | --- | --- |
| `src/main.tsx` | 挂载 Provider、导入 MDUI 与图标、初始化主题 | 业务逻辑、页面状态 |
| `src/App.tsx` | 路由配置、外观状态、跨页导航 | 页面内容、DOM 查询之外的壳层细节 |
| `src/shell/` | 抽屉、app bar、折叠、滚动时标题的显示、主题菜单 | 业务数据、页面查询、表单 |
| `src/pages/` | 页头、查询、局部状态、卡片组合 | 侧边栏、app bar、主题菜单 |
| `src/components/` | 展示组件、可复用结构 | 请求数据、读取 session、导入页面 |
| `src/features/` | 跨页面的独立功能 | 导入页面模块 |
| `src/api/` | 请求封装、错误、令牌注入 | UI、React 状态 |
| `src/app/` | 导航表、品牌配置、不含 UI 的应用常量 | 组件、样式 |
| `src/appearance.ts` | 主题预设、持久化、应用主题到 MDUI | 页面级主题覆盖 |

## 3. 依赖方向

允许：

```text
pages     → components, api, app, appearance
features  → components, api
shell     → components, app, appearance
components→ app（配置只读）, appearance（类型只读）
App       → shell, pages, app, appearance
main      → App, appearance, styles
```

禁止：

- `components/` → `pages/` 或 `features/`
- `pages/a/` → `pages/b/`（除非页面明确嵌入另一个页面，并在文档中登记）
- `features/` → `pages/`
- `shell/` → 任何页面或业务查询
- 页面 → 另一个页面的 CSS 文件（模板只有一个全局样式入口，避免样式文件分散）

如果两个页面都需要同一段内容，先判断它是**可复用的展示组件**（上移到 `components/`）还是**业务功能**（上移到 `features/`），页面之间不互相导入。

## 4. 启动顺序

`index.html` 的内联脚本先按持久化偏好给 `<html>` 加上 `mdui-theme-light/dark`，避免 CSS 先绘制出浅色。

`src/main.tsx`：

1. 导入 `mdui`、`mdui/mdui.css`。
2. 导入实际使用的 `@mdui/icons/*.js`。
3. 导入 `styles.css`。
4. 调用 `initializeAppearance()`（在 React 挂载前）。
5. 创建 `QueryClient`。
6. 渲染 `QueryClientProvider → BrowserRouter → App`。

启动顺序会影响首屏主题：

- 主题必须在首屏绘制前应用，否则会先显示浅色再变为深色，内联脚本负责先设置主题类，`setTheme` 负责最终值。
- 内联脚本里的 `app-template.theme` 必须与 `appearance.ts` 的 `STORAGE_KEY_THEME` 同步，修改键名时两处同时修改。
- 图标必须显式导入，MDUI 不会自动注册所有图标。
- `QueryClient` 只在 `main.tsx` 中创建一次，各组件不新建。

## 5. App 的职责

```tsx
const [appearance, setAppearance] = useState(readAppearance);
const chrome = useAppChrome(location.pathname);

useEffect(() => applyAppearance(appearance), [appearance]);

const page = pageFromPath(location.pathname);
const pageTitle = itemForPage(page).title;
```

- 外观状态只保存在 App 中，顶部菜单和设置页共用。
- `useAppChrome` 管理抽屉、折叠和滚动标题状态，`AppShell` 只使用这些状态，不另行创建。
- 路由使用 `Routes` 配置，页面组件不接收 `history` 或 `location`。需要导航时由 App 传入回调，或在页面内使用 `useNavigate`，两种方式选一种并保持一致。
- 模板由 App 传入 `onNavigate` / `onOpenComponents`，页面不直接依赖 Router，存量项目可以保留原有的导航方式。

## 6. 导航模型

`src/app/navigation.ts` 是唯一来源：

```ts
export type PageId = "overview" | "components" | "settings";

export const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "概览", icon: "dashboard", path: "/", title: "项目概览" },
  // ...
];
```

三个使用位置：

1. 侧边栏：`NAV_ITEMS.map(...)`
2. 路由：`pageFromPath` 得到当前页
3. app bar：`itemForPage(page).title`

新增页面的步骤：

1. 在 `NAV_ITEMS` 中增加一项（id、label、icon、path、title）。
2. 在 `components/NavIcon.tsx` 添加图标，并在 `main.tsx` 导入对应的 `@mdui/icons/*.js`。
3. 新建 `src/pages/<id>/<Name>Page.tsx`，使用 `Page page="<id>"`。
4. 在 `App.tsx` 配置 `<Route>`。
5. 在文档的组件和页面目录里登记（如果适用）。

应避免：

- 在页面中硬编码路由或标题。
- 为某个页面单独修改侧边栏顺序。
- 使用 `window.location` 绕过 Router。

角色和权限过滤（存量项目）：

```ts
const visibleNav = NAV_ITEMS.filter((item) => canSee(user, item.id));
```

过滤只发生在壳层渲染，不改变 `NAV_ITEMS` 本身，路由守卫仍在 App 或页面层。无权限时返回有权限的默认页，不渲染空白外壳。

## 7. 页面约定

```tsx
export function ExamplePage() {
  return (
    <Page page="overview" description="..." actions={...}>
      <div className="stats">...</div>
      <div className="grid">...</div>
    </Page>
  );
}
```

必须遵守的约定：

- 页面最外层是 `Page`，渲染为 `<section className="page">`。
- 页面标题由 `Page` 从 `NAV_ITEMS` 读取，不在页面中重复。
- 页头必须使用 `.page > .heading h2`，壳层依赖它实现滚动时标题的显示。
- 页面不渲染 `<aside>`、`<mdui-top-app-bar>`、主题菜单。
- 页面可以包含多个卡片，卡片之间使用 `.grid` 或 `.stats` 的 `gap`，不写页面级 margin。
- 页面可以管理自己的 query、局部状态和提交操作，这些内容保留在页面中，不上移到 App。
- 页面不应依赖另一个页面的内部组件，需要共享时，将组件上移到 `components/` 或 `features/`。

## 8. 外观与主题

```text
localStorage ──read──> App state ──apply──> setTheme / setColorScheme
      ▲                                          │
      └──────────── write ───────────────────────┘
```

- `Appearance = { theme: "light" | "dark" | "auto"; colorId: ColorPresetId }`
- `applyAppearance` 是唯一写入 MDUI 和 localStorage 的函数。
- 顶部菜单和设置页只调用回调，不直接调用 `setTheme`。
- 主题色只存 `id`，不存生成后的色板，刷新时按 id 重新应用。
- 页面中不写 `data-theme`、`.dark`、`prefers-color-scheme` 分支。

## 9. 数据与 API

### 请求入口

`src/api/client.ts`：

- `request<T>(path, options)` 拼接 `VITE_API_URL`。
- 自动序列化 JSON。
- 通过 `setTokenProvider` 注入令牌。
- 非 2xx 响应抛出 `ApiError`，包含 `status` 和 `message`。
- 204 返回 `undefined`。

页面不直接调用 `fetch`，也不在组件中拼接 base URL。存量项目可以把 `request` 换成自有的 API 客户端，页面仍然只依赖一个请求入口。

### TanStack Query

- 服务端数据使用 `useQuery` / `useMutation`，局部 UI 状态（菜单、草稿、选中项）使用 `useState`。
- query key 使用数组，并按资源命名：`["datasets"]`、`["dataset", id]`、`["jobs", { status }]`。
- 写操作成功后，用 `invalidateQueries({ queryKey: ["jobs"] })` 刷新相关查询。
- 轮询只用于运行中的任务，任务结束后停止，不保留永久 interval。
- 查询状态需要显式处理：`isLoading`、`isError`、空数据和成功。
- 页面管理 query，`components/` 不请求数据。

```tsx
const jobs = useQuery({
  queryKey: ["jobs"],
  queryFn: () => request<Job[]>("/api/v1/jobs"),
});
```

### URL 状态

- 页面导航、筛选、选中详情等可分享状态放入 URL（query string / path）。
- 打开详情、返回列表、刷新后保持同一视图由页面负责。
- 组件内存状态只保存“打开菜单”“未提交输入”等临时状态。
- URL 和全局 store 不保存同一份状态。

## 10. 认证与会话（存量项目）

模板没有认证。接入时建议：

1. `src/app/useSession.ts` 提供 `user`、`checkingSession`、`login`、`logout`。
2. `App` 在渲染页面前检查登录状态：未登录时重定向，检查会话期间显示进度。
3. 启动时调用 `setTokenProvider(() => readToken())`，把读取令牌的函数注入 `api/client.ts`。
4. `AccountButton` 替换成账户菜单（详情和退出），或直接链接到账户页。
5. 角色过滤只放在导航渲染和路由守卫中，不进入 `components/`。
6. 登录页是独立页面，不使用 `AppShell`。

认证属于应用层，不属于壳层。壳层只接收 `user` 的必要展示信息（头像、菜单项），不读取 token。

## 11. 状态保存位置

| 状态 | 保存位置 | 示例 |
| --- | --- | --- |
| 当前路由 | URL | `/components` |
| 可分享的筛选和选中状态 | URL query | `?job=...` |
| 服务端数据 | TanStack Query cache | 数据集列表、任务详情 |
| 页面局部交互 | 页面 `useState` | 草稿、展开项、当前 tab |
| 外观偏好 | App state + localStorage | theme、colorId |
| 抽屉、折叠和滚动 | `useAppChrome` | 不写入 localStorage |
| 认证 | session hook | user、token |

服务端数据只保存在 Query cache，不复制进 `useState`，外观状态只保存在一个位置，抽屉状态不放进 URL。

## 12. 新增页面（新项目）

1. 在 `navigation.ts` 中增加一项。
2. 在 `NavIcon` 和 `main.tsx` 中添加图标。
3. 新建页面文件，先创建 `Page` 和空 `Panel`。
4. 在 `App.tsx` 中配置路由。
5. 需要数据时，先定义类型与 `request` 调用，再用 `useQuery`。
6. 需要新的展示组件时，先确认现有 `components/` 能否组合，能组合就不新增。
7. 运行 `npm run build`，并在 1440 / 960 / 390 三个宽度检查。

## 13. 提取共享组件

满足任一条件才上移：

- 两个或两个以上页面使用同一结构。
- 结构用于表达状态、提示或空状态，而不只是排版。
- 需要统一的 token 用法或无障碍属性。

上移后：

- 只负责展示、不请求数据、不依赖 Router。
- props 使用与业务无关的命名（`title`、`tone`、`children`），业务字段不放进通用组件。
- 样式写在 `styles.css` 的对应区块，不新建 CSS 文件。
- 更新 `docs/components.md`。

## 14. 存量应用适配（概览）

详细步骤和完成标准见 [适配指南](adoption.md)。按架构调整的顺序如下：

1. **先接入外壳**：保留原路由，将其对应到 `NAV_ITEMS`，让侧边栏和 app bar 可用。
2. **再统一令牌**：把旧 CSS 的字面颜色替换为 `--mdui-color-*`，删除第二套主题。
3. **逐页迁移**：一次迁移一页，页面只保留内容，删除旧页头和侧边栏。
4. **接入认证和数据**：保留原 session/API，只替换接入位置。
5. **清理**：删除旧外壳、旧主题、重复断点和未使用的样式。
6. **回归测试**：三个宽度、三种主题、5 个预设、键盘操作。

迁移期间不重构业务代码，页面行为必须保持不变。

## 15. 反模式

| 反模式 | 后果 | 替代做法 |
| --- | --- | --- |
| 页面中再写一个侧边栏 | 两套导航，状态不同步 | 使用 shell |
| 页面自行设置主题 | 与 App 状态冲突 | 调用 App 传入的回调 |
| `components/` 中使用 `useQuery` | 复用范围受限，测试困难 | 查询留在页面或 feature |
| 页面 A 导入页面 B 的组件 | 删除或迁移时影响其他页面 | 上移共享组件 |
| 在 App 中写页面卡片 | App 代码过多 | 内容放在页面中 |
| 每个页面一套断点 | 响应式规则不一致 | 壳层断点唯一 |
| 把 token 写成 `var(--mdui-color-primary)` | 颜色无效 | `rgb(var(...))` |
| 使用 `!important` 覆盖 shadow DOM 内部样式 | 升级时容易失效 | `::part()` / token |
| 把服务端数据放进全局 store | 两份数据不一致 | Query cache |

## 16. 验证

- `npm run build` 通过（TypeScript 项目检查 + Vite 构建）。
- 路由：直接访问 `/`、`/components`、`/settings` 都可用，未知路由返回默认页。
- 刷新：主题和主题色保持，页面滚动位置按各页面规则重置。
- 抽屉：Esc、遮罩和导航点击都可以关闭，焦点返回菜单按钮。
- 滚动时页头淡出，app bar 标题出现，回到顶部后恢复。
- 数据：加载、空、错误、成功四种状态都有，失败后保留输入。
- 响应式：1440 / 1024 / 960 / 600 / 390 五个宽度无横向溢出。
- 代码：没有新增字面颜色值，页面之间没有互相导入，`components` 中没有数据请求。
