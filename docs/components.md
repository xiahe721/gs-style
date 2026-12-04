# 组件手册

`src/components/` 只放**纯展示**原语：不取数、不读 session、不依赖 Router。业务页面负责组合它们。

## 1. 目录

| 组件 | 文件 | 用途 | 取数 |
| --- | --- | --- | ---: |
| `Page` | `Page.tsx` | 页面骨架：页头 + 内容 | 否 |
| `Panel` | `Panel.tsx` | 卡片容器 | 否 |
| `Stat` | `Stat.tsx` | 统计数字卡 | 否 |
| `Notice` | `Notice.tsx` | 行内提示 | 否 |
| `StatusChip` | `StatusChip.tsx` | 状态标签 | 否 |
| `EmptyState` | `EmptyState.tsx` | 空状态 | 否 |
| `MduiSelect` | `MduiSelect.tsx` | 桥接 select 的 value/change | 否 |
| `MduiSwitch` | `MduiSwitch.tsx` | 桥接 switch 的 checked/change | 否 |
| `NavIcon` | `NavIcon.tsx` | 导航图标白名单 | 否 |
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
| `page` | `PageId` | 从 `NAV_ITEMS` 取 `title` |
| `description` | `ReactNode?` | 标题下的说明 |
| `actions` | `ReactNode?` | 右侧操作区 |
| `children` | `ReactNode` | 卡片内容 |

约束：

- 每页只用一次。
- 标题不要另写；`page` 是唯一来源。
- 页头选择器 `.page > .heading h2` 被 `useAppChrome` 依赖。
- 不在 `Page` 外面再包一层 `<section className="page">`。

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
- 样式通过 `[classname~="panel"]` 命中（见第 10 节）。
- 不在面板里再套面板；需要分区用分隔线或子标题。
- 卡片头只放 1–2 个低优先级操作。
- 需要整行表/图表时，外面加 `.span-full`。

## 4. Stat

```tsx
<Stat label="页面模块" value="3" hint="概览 / 组件 / 设置" />
```

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `label` | `string` | 指标名 |
| `value` | `string \| number` | 主数字 |
| `hint` | `string?` | 补充说明 |

- 放在 `.stats` 网格里，四列；≤ 960px 两列，≤ 600px 一列。
- 数字用 2rem / 400；单位放在 `value` 里或 `hint` 里，不要混用。
- 不要用 `Stat` 展示百分比进度；进度用 `.progress-*`。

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

- 背景用对应 container，文字用 on-container。
- 同一条提示不要既有 `Notice` 又弹 toast。
- 表单错误放在字段附近；页面错误放在结果附近。
- 不要传颜色/自定义 class 覆盖 tone。

## 6. StatusChip

```tsx
<StatusChip tone="success">已完成</StatusChip>
<StatusChip tone="warning">运行中</StatusChip>
```

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `tone` | `neutral \| info \| success \| warning \| danger` | 语义 |
| `children` | `string` | 必须可读的状态文案 |

- 内部圆点 `aria-hidden`；颜色不承担唯一语义。
- 文案用用户语言，不暴露后端枚举。
- 状态映射见 [设计令牌](design-tokens.md) 第 3.3 节。
- 表格、列表、卡片头都可以用；不要在按钮里塞 `StatusChip`。

## 7. EmptyState

```tsx
<EmptyState
  title="还没有内容"
  description="说明为什么为空，以及下一步可以做什么。"
  action={<mdui-button variant="tonal">创建第一条</mdui-button>}
/>
```

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `title` | `string` | 一句话 |
| `description` | `string` | 最多两行 |
| `action` | `ReactNode?` | 最多一个操作 |

- 空状态不是错误态；失败用 `Notice tone="error"` + 重试。
- 不要用空状态隐藏“加载失败”。

## 8. MduiSelect

React 18 不会把 MDUI 自定义元素内部触发的 `change` 当作受控事件转发，所以需要桥接：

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
| `onChange` | `(event) => void?` | 桥接后的 change |
| `children` | `ReactNode` | `mdui-menu-item` |
| 其余 | 原生属性 | `label`、`variant`、`disabled` 等 |

- 不要直接依赖 `<mdui-select onChange>`。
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
| `onCheckedChange` | `(checked: boolean) => void` | 桥接后的 change |
| 其余 | 原生属性 | `disabled`、`aria-label` 等 |

- 文本标签放在旁边（`.setting-row`），不要只靠开关表达含义。
- 开关不是复选框；多选场景用 `mdui-checkbox`。

## 10. NavIcon / ThemeIcon

`NavIcon` 维护有限图标映射，避免页面拼图标元素名：

```tsx
<NavIcon name="dashboard" />
```

新增图标：

1. `NavIcon.tsx` 加映射；
2. `main.tsx` import 对应 `@mdui/icons/*.js`；
3. 确认图标在浅色/深色下都可见。

`ThemeIcon` 根据 `theme` 返回太阳/月亮/半自动图标，只给 `ThemeModeMenu` 用。

## 11. 自定义元素与 className

MDUI 是 Web Components。React 18 对含连字符的标签把 `className` 写成 **`classname` 属性**，不是 `class`：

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

普通 HTML 元素（`div`、`section`、`aside`）仍然用 `.class`。这是模板里两种选择器并存的唯一原因，不是笔误。

需要穿透 MDUI 内部结构时用 `::part()`：

```css
mdui-top-app-bar[classname~="desktop-app-bar"] { ... }
.desktop-drawer mdui-list-item::part(container) { padding-inline: 26px; }
.preset-grid mdui-button::part(button) { width: 100%; justify-content: flex-start; }
```

不要用 `!important` 穿透 shadow DOM。

## 12. 组件写法

新增共享组件时：

- 文件放 `src/components/`，一个文件一个组件；
- props 领域无关，避免把业务字段塞进通用组件；
- 无 `useQuery`、无 `useSession`、无 `useNavigate`；
- 颜色/圆角/阴影用 token；
- 无障碍属性内置（`aria-label`、`aria-hidden`、`scope` 等）；
- 样式加到 `styles.css` 对应区块，不新建 CSS 文件；
- 更新本文件的目录表。

## 13. 不放进 components 的东西

| 内容 | 放哪 |
| --- | --- |
| 页面查询、提交 | `pages/` |
| 跨页面领域能力（如 assistant） | `features/` |
| 路由守卫、登录态 | `App` / `app/useSession` |
| 主题菜单、抽屉 | `shell/` |
| 页面专属布局 | 页面目录 |
| 一次性样式 | 页面 + 现有 class，不新增全局类 |
