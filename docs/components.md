# 组件手册

`src/components/` 只放**基础展示组件**：不请求数据、不读取 session、不依赖 Router。业务页面负责组合它们。

## 1. 目录

| 组件 | 文件 | 用途 | 数据请求 |
| --- | --- | --- | ---: |
| `Page` | `Page.tsx` | 页面骨架：页头和内容 | 否 |
| `Panel` | `Panel.tsx` | 卡片容器 | 否 |
| `Stat` | `Stat.tsx` | 统计数字卡 | 否 |
| `Notice` | `Notice.tsx` | 行内提示 | 否 |
| `StatusChip` | `StatusChip.tsx` | 状态标签 | 否 |
| `EmptyState` | `EmptyState.tsx` | 空状态 | 否 |
| `MduiSelect` | `MduiSelect.tsx` | 转发 select 的 value 和 change | 否 |
| `MduiSwitch` | `MduiSwitch.tsx` | 转发 switch 的 checked 和 change | 否 |
| `NavIcon` | `NavIcon.tsx` | 导航图标列表 | 否 |
| `ThemeIcon` | `ThemeIcon.tsx` | 主题模式图标 | 否 |

## 2. Page

```tsx
<Page
  page="overview"
  description="一句话说明。"
  actions={<mdui-button variant="filled">新建</mdui-button>}
>
  <div className="grid">...</div>
</Page>
```

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `page` | `PageId` | 从 `NAV_ITEMS` 读取 `title` |
| `description` | `ReactNode?` | 标题下的说明 |
| `actions` | `ReactNode?` | 右侧操作区 |
| `children` | `ReactNode` | 卡片内容 |

使用限制：

- 每个页面只使用一次。
- 页面标题不另行编写，`page` 是唯一来源。
- `useAppChrome` 依赖页头选择器 `.page > .heading h2`。
- 不在 `Page` 外再包一层 `<section className="page">`。

## 3. Panel

```tsx
<Panel
  title="最近活动"
  action={<mdui-button variant="text">查看全部</mdui-button>}
>
  <div className="list">...</div>
</Panel>
```

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `title` | `ReactNode` | 卡片标题 |
| `action` | `ReactNode?` | 卡片头右侧操作 |
| `children` | `ReactNode` | 内容 |

规则：

- 根元素是 `mdui-card variant="outlined"`，`className="panel"`。
- 样式通过 `[classname~="panel"]` 匹配（见第 11 节）。
- 面板中不再嵌套面板，需要分区时使用分隔线或子标题。
- 卡片头只放 1–2 个低优先级操作。
- 需要整行表格或图表时，外层添加 `.span-full`。

## 4. Stat

```tsx
<Stat label="页面模块" value="3" hint="概览 / 组件 / 设置" />
```

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `label` | `string` | 指标名 |
| `value` | `string \| number` | 主数字 |
| `hint` | `string?` | 补充说明 |

- 放在 `.stats` 网格中，默认四列，≤ 960px 为两列，≤ 600px 为一列。
- 数字使用 2rem / 400，单位放在 `value` 或 `hint` 中，两者不混用。
- `Stat` 不用于展示百分比进度，进度使用 `.progress-*`。

## 5. Notice

```tsx
<Notice tone="warning">
  保存失败，请检查网络后重试。
</Notice>
```

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `tone` | `info \| success \| warning \| error` | 语义 |
| `children` | `ReactNode` | 文案 |

- 背景使用对应的 container token，文字使用 on-container token。
- 同一条提示只使用一种方式显示：`Notice` 或 toast。
- 表单错误放在字段附近，页面错误放在结果附近。
- tone 通过组件属性设置，不用颜色或自定义 class 覆盖。

## 6. StatusChip

```tsx
<StatusChip tone="success">已完成</StatusChip>
<StatusChip tone="warning">运行中</StatusChip>
```

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `tone` | `neutral \| info \| success \| warning \| danger` | 语义 |
| `children` | `string` | 必须可读的状态文案 |

- 内部圆点设置 `aria-hidden`，颜色不作为唯一的语义信息。
- 文案使用用户语言，不暴露后端枚举。
- 状态与颜色的对照见 [设计令牌](design-tokens.md) 第 3.3 节。
- 表格、列表、卡片头都可以使用，按钮中不放入 `StatusChip`。

## 7. EmptyState

```tsx
<EmptyState
  title="还没有内容"
  description="说明为空的原因和下一步操作。"
  action={<mdui-button variant="tonal">创建第一条</mdui-button>}
/>
```

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `title` | `string` | 一句话 |
| `description` | `string` | 最多两行 |
| `action` | `ReactNode?` | 最多一个操作 |

- 空状态和错误态含义不同，加载失败时使用 `Notice tone="error"` 和重试操作。
- 空状态不用于替代加载失败提示。

## 8. MduiSelect

React 18 不会把 MDUI 自定义元素内部触发的 `change` 当作受控事件转发，所以需要手动转发：

```tsx
<MduiSelect
  label="主题模式"
  variant="outlined"
  value={theme}
  onChange={(event) => setTheme(String(event.target.value))}
>
  <mdui-menu-item value="light">浅色模式</mdui-menu-item>
  <mdui-menu-item value="dark">深色模式</mdui-menu-item>
  <mdui-menu-item value="auto">跟随系统</mdui-menu-item>
</MduiSelect>
```

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `value` | `string \| string[]?` | 受控值 |
| `onChange` | `(event) => void?` | 转发后的 change |
| `children` | `ReactNode` | `mdui-menu-item` |
| 其余 | 原生属性 | `label`、`variant`、`disabled` 等 |

- 使用本组件转发 `change` 事件，不直接依赖 `<mdui-select>` 的 `onChange`。
- 值从 `event.target.value` 读取。
- 需要多选时传数组，并确认 MDUI 的 `selects` 配置。

## 9. MduiSwitch

```tsx
<MduiSwitch
  checked={notify}
  onCheckedChange={setNotify}
  aria-label="完成后通知"
/>
```

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `checked` | `boolean` | 受控值 |
| `onCheckedChange` | `(checked: boolean) => void` | 转发后的 change |
| 其余 | 原生属性 | `disabled`、`aria-label` 等 |

- 文本标签放在旁边（`.setting-row`），除开关外还需要文字标签。
- 开关和复选框语义不同，多选场景使用 `mdui-checkbox`。

## 10. NavIcon / ThemeIcon

`NavIcon` 维护有限的图标列表，避免页面直接拼接图标元素名：

```tsx
<NavIcon name="dashboard" />
```

新增图标：

1. 在 `NavIcon.tsx` 中添加图标项。
2. 在 `main.tsx` 中导入对应的 `@mdui/icons/*.js`。
3. 确认图标在浅色和深色下都可见。

`ThemeIcon` 根据 `theme` 返回太阳、月亮或跟随系统图标，只供 `ThemeModeMenu` 使用。

## 11. 自定义元素与 className

MDUI 使用 Web Components。React 18 对含连字符的标签会把 `className` 写成 **`classname` 属性**，不会写成 `class` 属性：

```html
<mdui-card classname="panel">...</mdui-card>
```

因此：

```css
/* 正确：命中自定义元素的 classname 属性 */
[classname~="panel"] { ... }

/* 错误：mdui-card 上没有 class="panel" */
.panel { ... }
```

普通 HTML 元素（`div`、`section`、`aside`）仍然使用 `.class`。模板同时保留两种选择器，原因在此。

需要访问 MDUI 内部结构时使用 `::part()`：

```css
mdui-top-app-bar[classname~="desktop-app-bar"] { ... }
.desktop-drawer mdui-list-item::part(container) { padding-inline: 26px; }
.preset-grid mdui-button::part(button) { width: 100%; justify-content: flex-start; }
```

覆盖 shadow DOM 内部样式时使用 `::part()`，不使用 `!important`。

## 12. 组件编写规则

新增共享组件时：

- 文件放在 `src/components/`，一个文件一个组件。
- props 与业务无关，避免把业务字段放入通用组件。
- 不使用 `useQuery`、`useSession` 或 `useNavigate`。
- 使用 token 定义颜色、圆角和阴影。
- 内置无障碍属性（`aria-label`、`aria-hidden`、`scope` 等）。
- 样式写入 `styles.css` 的对应区块，不新建 CSS 文件。
- 更新本文件的目录表。

## 13. 不放在 components 中的内容

| 内容 | 放置位置 |
| --- | --- |
| 页面查询和提交操作 | `pages/` |
| 跨页面的业务功能（例如 assistant） | `features/` |
| 路由守卫和登录状态 | `App` / `app/useSession` |
| 主题菜单和抽屉 | `shell/` |
| 页面专属布局 | 页面目录 |
| 仅用于单个页面的样式 | 页面和现有 class，不新增全局 class |
