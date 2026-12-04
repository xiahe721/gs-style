# GearSense 风格前端模板

一套可以直接运行的**空白前端外壳**，从 GearSense 前端抽取：React 18 + TypeScript + Vite + MDUI 2，包含桌面侧边栏、顶部应用栏、右上角主题切换器、移动端抽屉、页头大标题和卡片体系。页面内容只保留“页头 + 卡片”，不包含 GearSense 工作流、数据集等业务交互。

模板面向两类工作：

- **新项目**：复制本目录，替换品牌与导航，直接在空卡片里写内容。
- **存量项目适配**：先接入外壳与设计令牌，再逐页迁移内容，最后清理旧样式。步骤见 [适配指南](docs/adoption.md)。

> **硬性约束：遵守 MDUI design token。**
> 颜色、形状、阴影、状态层、动效一律引用 `--mdui-color-*`、`--mdui-shape-corner-*`、`--mdui-elevation-*`、`--mdui-state-layer-*`、`--mdui-motion-*`。字号以 MDUI typescale 为基线，只允许 [样式指南](docs/style-guide.md) 中列出的页面标题与紧凑元数据覆盖，不得另立字体系统。除了 `src/appearance.ts` 里的主题色预设，样式文件不允许出现字面颜色值。原因、映射表与审查方法见 [设计令牌](docs/design-tokens.md)。

## 预览

桌面浅色：288px 侧边栏、64px app bar、页头与卡片网格。

![桌面概览](docs/images/overview-desktop.png)

深色模式下的组件画廊；主题、圆角与状态全部由 token 派生。

![深色组件页](docs/images/components-dark.png)

移动端覆盖式抽屉；同一份导航数据，换成 `min(288px, 80vw)` 的容器。

<img src="docs/images/overview-mobile-drawer.png" alt="移动端抽屉" width="320" />

## 包含什么

- **应用外壳**：288px 桌面侧边栏（可折叠到 76px）、64px 顶部应用栏、移动端覆盖式抽屉。
- **主题切换**：浅色 / 深色 / 跟随系统；5 套主题色预设；localStorage 持久化；`index.html` 内联脚本先落主题类，`initializeAppearance()` 再精确应用，避免首屏闪烁。
- **页面骨架**：页面大标题、描述、右侧操作区、响应式卡片网格、统计卡、状态、提示、进度、表格、空状态。
- **组件样例**：`概览 / 组件 / 设置` 三个页面，全部是 dummy 内容，用于展示样式和结构。
- **响应式**：960px 切换移动外壳；600px 收紧页边距并把网格压到单列。
- **文档**：样式规范、令牌规则、架构边界、组件用法、响应式细则、存量项目适配清单。

## 快速开始

要求 Node.js 20+（与 GearSense 一致时使用 Node 22）与 npm。

```bash
npm ci
npm run dev
```

打开 `http://127.0.0.1:5173/`。生产构建：

```bash
npm run build
npm run preview
```

模板默认不连接后端。需要独立 API 时，复制 `.env.example` 为 `.env` 并设置 `VITE_API_URL`；页面通过 `src/api/client.ts` 发请求。

部署到静态服务器时，需要把所有前端路径回退到 `index.html`（SPA rewrite），否则直接访问 `/components` 会 404。

## 目录结构

```text
.
├── docs/                      # 规范与迁移文档（先读 docs/README.md）
├── public/favicon.svg
├── src/
│   ├── api/client.ts          # 共享请求入口（模板内无业务调用）
│   ├── app/
│   │   ├── brand.ts           # 品牌名、副标题、账户与文档链接
│   │   └── navigation.ts      # 路由、侧边栏、页面标题的唯一来源
│   ├── components/            # 纯展示原语，不取数、不读 session
│   ├── pages/
│   │   ├── overview/          # 概览：统计、活动、步骤、进度
│   │   ├── components/        # 组件画廊：按钮、状态、表单、色板、表格
│   │   └── settings/          # 外观偏好与接入说明
│   ├── shell/
│   │   ├── AppShell.tsx       # 框架、抽屉、app bar
│   │   ├── AppMenus.tsx       # 文档、主题色、主题模式、账户入口
│   │   └── useAppChrome.ts    # 抽屉、折叠、滚动标题收纳
│   ├── App.tsx                # 路由装配与外观状态
│   ├── appearance.ts          # 主题预设、持久化、MDUI 应用
│   ├── main.tsx               # Provider、MDUI 组件/图标、样式入口
│   └── styles.css             # 全局布局与组件规则
├── index.html
├── package.json
└── vite.config.ts
```

## 页面怎么写

页面只负责内容和自己的数据，不复制外壳、页头、主题菜单：

```tsx
import { Page } from "../../components/Page";
import { Panel } from "../../components/Panel";
import { Stat } from "../../components/Stat";

export function ExamplePage() {
  return (
    <Page
      page="overview"
      description="一句话说明这个页面解决什么问题。"
      actions={<mdui-button variant="filled">新建条目</mdui-button>}
    >
      <div className="stats">
        <Stat label="条目" value={12} hint="本周新增 3 条" />
      </div>
      <div className="grid">
        <Panel title="列表">
          {/* 放真实内容 */}
        </Panel>
        <Panel title="说明">
          {/* 放真实内容 */}
        </Panel>
      </div>
    </Page>
  );
}
```

注意：

- `Page` 的标题来自 `src/app/navigation.ts`，不要在页面里另写一份。
- 滚动后标题收进 app bar 的逻辑依赖 `.page > .heading h2`，不要绕开 `Page` 另起页头。
- 自定义组件放 `src/components/`；页面专属组件留在页面目录。
- 取数用 TanStack Query；一个页面拥有自己的 query、局部状态和操作。
- 壳层不取业务数据，`components/` 不取数、不读 session。

## 定制入口

| 想改什么 | 改哪里 |
| --- | --- |
| 应用名、副标题、头像字母、示例账户名、文档链接 | `src/app/brand.ts` |
| 导航项、路由、页面标题 | `src/app/navigation.ts` |
| 新增页面 | 新建 `src/pages/<name>/`，在 `navigation.ts` 登记，在 `App.tsx` 挂路由 |
| 主题色预设 | `src/appearance.ts` 的 `COLOR_PRESETS` |
| 偏好存储命名空间 | `src/appearance.ts` 的 `STORAGE_KEY_*` |
| 字体栈、间距、布局常量 | `src/styles.css` 的 `:root` |
| 后端地址 | `.env` 的 `VITE_API_URL` |
| 认证 | 替换 `AccountButton`，在 `api/client.ts` 注入 `setTokenProvider` |

## 文档

| 文档 | 内容 |
| --- | --- |
| [docs/README.md](docs/README.md) | 文档索引与阅读顺序 |
| [docs/style-guide.md](docs/style-guide.md) | 完整视觉规范：外壳、页头、卡片、排版、状态、密度、无障碍 |
| [docs/design-tokens.md](docs/design-tokens.md) | MDUI design token 规则、语义色映射、审查命令 |
| [docs/architecture.md](docs/architecture.md) | 分层、依赖方向、状态归属、取数与页面契约 |
| [docs/components.md](docs/components.md) | 共享组件 API、用法、Web Components 注意事项 |
| [docs/responsive.md](docs/responsive.md) | 断点、移动外壳、标题收纳、网格与表格策略 |
| [docs/adoption.md](docs/adoption.md) | 把外壳接进存量应用的阶段、退出标准与回归清单 |

## 验证

提交前至少执行：

```bash
npm run build
```

并手工检查：

- 1440px 桌面：侧边栏、折叠按钮、页头、2 列卡片、滚动后的 app bar 标题。
- 960px 附近：从桌面外壳切到移动外壳，无横向滚动条。
- 390px 手机：固定 app bar、抽屉打开/关闭、Esc/遮罩关闭、表格横向滚动。
- 浅色 / 深色 / 跟随系统三态，以及 5 个主题色预设。
- 焦点可见、图标按钮有 `aria-label`、状态不只靠颜色。

## 与 GearSense 的关系

模板保留了 GearSense 的布局比例、间距尺、卡片层级、状态语义和主题切换方式，并刻意去掉业务页面。它不依赖 GearSense 的后端或数据；GearSense 后续调整外壳时，可以反向同步到本模板，但不要把业务代码带回来。
