# 架构与开发约定

本文件说明模板的分层、依赖方向和状态归属。目标不是增加抽象，而是让“加一个页面”“接一个接口”“迁移旧页面”都有唯一正确的位置。

## 1. 目标与非目标

**目标**

- 外壳（侧边栏、app bar、主题、响应式）只实现一次。
- 页面能独立开发、独立删除、独立迁移。
- 所有视觉值来自 MDUI token。
- 新项目可以直接运行；存量项目可以按页接入。

**非目标**

- 不提供业务领域模型、后端、认证实现。
- 不强制使用某个数据请求库之外的框架。
- 不把 GearSense 的工作流/数据集交互带进模板。

## 2. 分层

```text
main.tsx
  └─ Provider（QueryClient、Router）
       └─ App.tsx（外观状态、路由装配、chrome 状态）
            └─ shell/（AppShell、AppMenus、useAppChrome）
                 └─ pages/（页面内容、查询、局部状态）
                      ├─ components/（纯展示原语）
                      ├─ features/（可选的跨页面切片）
                      └─ api/（共享请求入口）
app/（导航、品牌、格式化等无 UI 的应用配置）
appearance.ts（主题预设与持久化）
styles.css（全局布局与组件规则）
```

### 职责表

| 目录 | 负责 | 不负责 |
| --- | --- | --- |
| `src/main.tsx` | 挂载 Provider、导入 MDUI 与图标、初始化主题 | 业务逻辑、页面状态 |
| `src/App.tsx` | 路由装配、外观状态、跨页导航 | 页面内容、DOM 查询以外的壳层细节 |
| `src/shell/` | 抽屉、app bar、折叠、滚动标题、主题菜单 | 业务数据、页面查询、表单 |
| `src/pages/` | 页头内容、查询、局部状态、卡片组合 | 侧边栏/app bar/主题菜单 |
| `src/components/` | 纯展示、可复用结构 | 取数、读 session、import 页面 |
| `src/features/` | 跨页面的独立能力 | import 页面模块 |
| `src/api/` | 请求封装、错误、令牌注入 | UI、React 状态 |
| `src/app/` | 导航表、品牌配置、无 UI 的应用常量 | 组件、样式 |
| `src/appearance.ts` | 主题预设、持久化、MDUI 应用 | 页面级主题覆盖 |

## 3. 依赖方向

允许：

```text
pages     → components, api, app, appearance
features  → components, api
shell     → components, app, appearance
components→ app（只读配置）, appearance（只读类型）
App       → shell, pages, app, appearance
main      → App, appearance, styles
```

禁止：

- `components/` → `pages/` 或 `features/`
- `pages/a/` → `pages/b/`（除非页面明确嵌入另一个页面，并在文档中登记）
- `features/` → `pages/`
- `shell/` → 任何页面或业务查询
- 页面 → 另一个页面的 CSS 文件（模板只有一个全局样式入口，避免样式碎片）

如果两个页面都需要同一段内容，先判断它是**展示原语**（上移 `components/`）还是**领域能力**（上移 `features/`），不要互相 import。

## 4. 启动顺序

`index.html` 的内联脚本先按持久化偏好给 `<html>` 加上 `mdui-theme-light/dark`，避免 CSS 先绘制出浅色。

`src/main.tsx`：

1. 导入 `mdui`、`mdui/mdui.css`；
2. 导入实际使用的 `@mdui/icons/*.js`；
3. 导入 `styles.css`；
4. 调用 `initializeAppearance()`（在 React 挂载前）；
5. 创建 `QueryClient`；
6. 渲染 `QueryClientProvider → BrowserRouter → App`。

顺序很重要：

- 主题必须在首屏绘制前应用，否则会出现浅色闪一下再变深色；内联脚本负责“先落类”，`setTheme` 负责最终精确值。
- 内联脚本里的 `app-template.theme` 必须与 `appearance.ts` 的 `STORAGE_KEY_THEME` 同步；改键名时两处一起改。
- 图标必须显式 import；MDUI 不会自动注册所有图标。
- `QueryClient` 只创建一次；不要在组件里 new。

## 5. App 的职责

```tsx
const [appearance, setAppearance] = useState(readAppearance);
const chrome = useAppChrome(location.pathname);

useEffect(() => applyAppearance(appearance), [appearance]);

const page = pageFromPath(location.pathname);
const pageTitle = itemForPage(page).title;
```

- 外观状态是应用级单例，顶部菜单与设置页共享。
- `useAppChrome` 持有抽屉/折叠/滚动标题状态；`AppShell` 只消费，不自己造状态。
- 路由用 `Routes` 装配；页面组件不接收 `history` 或 `location`，需要导航时由 App 传回调，或在页面内用 `useNavigate`（两者选一，保持一致）。
- 模板用 App 传 `onNavigate` / `onOpenComponents`，页面不直接依赖 Router；存量项目可保留自己的导航方式。

## 6. 导航模型

`src/app/navigation.ts` 是唯一来源：

```ts
export type PageId = "overview" | "components" | "settings";

export const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "概览", icon: "dashboard", path: "/", title: "项目概览" },
  // ...
];
```

三处消费：

1. 侧边栏：`NAV_ITEMS.map(...)`
2. 路由：`pageFromPath` 得到当前页
3. app bar：`itemForPage(page).title`

新增页的顺序：

1. 在 `NAV_ITEMS` 加一项（id、label、icon、path、title）。
2. 在 `components/NavIcon.tsx` 加图标映射，并在 `main.tsx` import 对应 `@mdui/icons/*.js`。
3. 新建 `src/pages/<id>/<Name>Page.tsx`，使用 `Page page="<id>"`。
4. 在 `App.tsx` 挂 `<Route>`。
5. 在文档的组件/页面目录里登记（如适用）。

不要：

- 在页面里硬编码路径或标题；
- 为某个页面单独改侧边栏顺序；
- 用 `window.location` 绕过 Router。

角色/权限过滤（存量项目）：

```ts
const visibleNav = NAV_ITEMS.filter((item) => canSee(user, item.id));
```

过滤只发生在壳层渲染，不改变 `NAV_ITEMS` 本身；路由守卫仍在 App 或页面层。无权限时回到有权限的默认页，不要显示空白壳。

## 7. 页面契约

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

硬性约定：

- 页面最外层是 `Page`，产出 `<section className="page">`。
- 页面标题由 `Page` 从 `NAV_ITEMS` 取，不在页面里重复。
- 页头必须是 `.page > .heading h2`；壳层的滚动收纳依赖它。
- 页面不渲染 `<aside>`、`<mdui-top-app-bar>`、主题菜单。
- 页面可以拥有多个卡片；卡片之间用 `.grid` / `.stats` 的 `gap`，不写页面级 margin。
- 页面可以有自己的 query、局部状态、提交动作；这些不应上移到 App。
- 页面不应依赖另一个页面的内部组件；需要共享时上移。

## 8. 外观与主题

```text
localStorage ──read──> App state ──apply──> setTheme / setColorScheme
      ▲                                          │
      └──────────── write ───────────────────────┘
```

- `Appearance = { theme: "light" | "dark" | "auto"; colorId: ColorPresetId }`
- `applyAppearance` 是唯一写入 MDUI 与 localStorage 的地方。
- 顶部菜单、设置页都只调用回调，不直接调用 `setTheme`。
- 主题色只存 `id`，不存生成后的色板；刷新时按 id 重新应用。
- 不要在页面里写 `data-theme`、`.dark`、`prefers-color-scheme` 分支。

## 9. 数据与 API

### 请求入口

`src/api/client.ts`：

- `request<T>(path, options)` 统一拼接 `VITE_API_URL`；
- 自动序列化 JSON；
- 通过 `setTokenProvider` 注入令牌；
- 非 2xx 抛 `ApiError`，带 `status` 与 `message`；
- 204 返回 `undefined`。

页面不要直接 `fetch`，也不要在组件里拼接 base URL。存量项目可以把 `request` 换成自己的生成客户端，但保持“页面只依赖一个入口”的约定。

### TanStack Query

- 服务端数据用 `useQuery` / `useMutation`；局部 UI（菜单、草稿、选中项）用 `useState`。
- query key 用数组，按资源分层：`["datasets"]`、`["dataset", id]`、`["jobs", { status }]`。
- 写操作成功后精确失效：`invalidateQueries({ queryKey: ["jobs"] })`。
- 轮询只用于运行中的任务；结束后停止，不要永久 interval。
- 查询状态要显式处理：`isLoading`、`isError`、空数据、成功。
- 页面拥有 query；`components/` 不取数。

```tsx
const jobs = useQuery({
  queryKey: ["jobs"],
  queryFn: () => request<Job[]>("/api/v1/jobs"),
});
```

### URL 状态

- 页面导航、筛选、选中详情等可分享状态放 URL（query string / path）。
- 打开详情、返回列表、刷新后保持同一视图，是页面自己的责任。
- 只在组件内存里保存“打开菜单”“未提交输入”等瞬态状态。
- 不要在 URL 和全局 store 里存同一份状态。

## 10. 认证与会话（存量项目）

模板没有认证。接入时建议：

1. `src/app/useSession.ts` 提供 `user`、`checkingSession`、`login`、`logout`；
2. `App` 在渲染页面前做 gate：未登录重定向，检查中显示进度；
3. `setTokenProvider(() => readToken())` 在启动时注入 `api/client.ts`；
4. `AccountButton` 替换成账户菜单（详情/退出），或直接链接账户页；
5. 角色过滤只在导航渲染和路由守卫，不进入 `components/`；
6. 登录页是独立页面，不套 `AppShell`。

原则：**认证是应用级关注点，不是壳层关注点。** 壳层只接收 `user` 的必要展示信息（头像、菜单项），不读 token。

## 11. 状态归属

| 状态 | 归属 | 示例 |
| --- | --- | --- |
| 当前路由 | URL | `/components` |
| 可分享筛选/选中 | URL query | `?job=...` |
| 服务端数据 | TanStack Query cache | 数据集列表、任务详情 |
| 页面局部交互 | 页面 `useState` | 草稿、展开项、当前 tab |
| 外观偏好 | App state + localStorage | theme、colorId |
| 抽屉/折叠/滚动 | `useAppChrome` | 不持久化 |
| 认证 | session hook | user、token |

不要把服务端数据复制进 `useState`；不要在多个位置各存一份外观；不要把抽屉状态放进 URL。

## 12. 加一个页面（新项目）

1. `navigation.ts` 加项。
2. `NavIcon` + `main.tsx` 加图标。
3. 新建页面文件，先写 `Page` + 空 `Panel`。
4. `App.tsx` 挂路由。
5. 需要数据时，先定义类型与 `request` 调用，再用 `useQuery`。
6. 需要新展示原语时，先确认现有 `components/` 能否组合；能组合就不新增。
7. 跑 `npm run build`，在 1440 / 960 / 390 三个宽度检查。

## 13. 抽共享组件

满足任一条件才上移：

- 两个以上页面使用同一结构；
- 结构承担语义（状态、提示、空状态），而不是单纯排版；
- 需要统一的 token 用法或无障碍属性。

上移后：

- 纯展示、无取数、无 Router 依赖；
- props 用领域无关命名（`title`、`tone`、`children`），不要把业务字段塞进通用组件；
- 样式写在 `styles.css` 的对应区块，不新建 CSS 文件；
- 更新 `docs/components.md`。

## 14. 存量应用适配（概览）

详细步骤与退出标准见 [适配指南](adoption.md)。这里是架构层面的顺序：

1. **先接外壳**：保留原路由，映射到 `NAV_ITEMS`，让侧边栏/app bar 可用。
2. **再收令牌**：把旧 CSS 的字面颜色映射到 `--mdui-color-*`，删除第二套主题。
3. **逐页迁移**：一次一页，页面只保留内容；旧页头/侧边栏删除。
4. **接认证与数据**：保留原 session/API，只替换装配点。
5. **清理**：删除旧 shell、旧主题、重复断点、死样式。
6. **回归**：三个宽度、三种主题、5 个预设、键盘路径。

不要“一边迁移一边重构业务”；页面行为不变是迁移期的硬约束。

## 15. 反模式

| 反模式 | 后果 | 替代 |
| --- | --- | --- |
| 页面里再写一个侧边栏 | 双导航、状态分叉 | 用 shell |
| 页面自己设置主题 | 与 App 状态冲突 | 回调 App |
| `components/` 里 `useQuery` | 复用受限、测试困难 | 查询留在页面/feature |
| 页面 A import 页面 B 的组件 | 删除/迁移牵连 | 上移共享组件 |
| 在 App 里写页面卡片 | App 膨胀 | 页面拥有内容 |
| 每个页面一套断点 | 响应式分叉 | 壳层断点唯一 |
| 把 token 写成 `var(--mdui-color-primary)` | 颜色无效 | `rgb(var(...))` |
| 用 `!important` 穿透 shadow DOM | 升级易碎 | `::part()` / token |
| 把服务端数据放进全局 store | 双份真相 | Query cache |

## 16. 验证

- `npm run build` 通过（TypeScript 项目检查 + Vite 构建）。
- 路由：直接访问 `/`、`/components`、`/settings` 都可用；未知路径回默认页。
- 刷新：主题/主题色保持；页面滚动位置按页面策略重置。
- 抽屉：Esc、遮罩、导航点击都能关；焦点归还。
- 滚动：页头淡出、app bar 标题出现；回到顶部恢复。
- 数据：加载/空/错误/成功四态都有；失败不清空输入。
- 响应式：1440 / 1024 / 960 / 600 / 390 五个宽度无横向溢出。
- 代码：没有新增字面色值；没有页面 import 页面；没有 `components` 取数。
