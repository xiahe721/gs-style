# 样式指南

本指南定义“GearSense 风格”的可复用部分：框架比例、页头、卡片、排版、状态和响应式。业务页面可以有自己的信息结构，但**外壳与视觉语法不应分叉**。

> 颜色、形状、阴影、状态层与动效必须来自 MDUI design token；字号以 MDUI typescale 为基线，只保留本文第 10 节列出的少量覆盖。具体规则见 [设计令牌](design-tokens.md)。本指南提到的色值名称都是语义角色，不是字面颜色。

## 1. 设计原则

1. **壳层稳定，内容变化。** 侧边栏、app bar、主题入口在所有页面保持同一位置与行为；页面只替换标题下的内容。
2. **页面先看标题，再看卡片。** 每页只有一个页面级 `h2`。信息靠卡片分组，不靠更多标题层级堆叠。
3. **低饱和、可长时间阅读。** 大面积使用 surface 系列；primary 只用于主操作、选中态和关键强调。
4. **状态有文字。** 颜色只做强化，任何状态都必须有可读标签。
5. **尺寸有阶。** 间距取 4px 的倍数；圆角取 small / medium / large；不引入第四套尺度。
6. **先桌面后移动，但不为移动做第二套设计。** 同一套 DOM，通过断点和抽屉切换布局。

## 2. 应用骨架

### 桌面（> 960px）

```text
┌──────────────────────┬───────────────────────────────────────────────┐
│ 品牌区 64px           │ 顶部应用栏 64px        [文档][色][主题][账户] │
│──────────────────────│───────────────────────────────────────────────│
│ 概览                  │                                               │
│ 组件                  │   页面大标题                    [页面操作]     │
│ 设置                  │   页面说明                                    │
│                      │                                               │
│                      │   ┌─────────┐ ┌─────────┐                     │
│                      │   │ 统计卡   │ │ 统计卡   │                     │
│                      │   └─────────┘ └─────────┘                     │
│                      │   ┌───────────┐ ┌───────────┐                 │
│                      │   │ 卡片       │ │ 卡片       │                 │
│                      │   └───────────┘ └───────────┘                 │
│ 折叠按钮              │                                               │
└──────────────────────┴───────────────────────────────────────────────┘
```

### 移动（≤ 960px）

```text
┌──────────────────────────────────────────┐
│ ☰   [页面标题，滚动后出现]   [色][主题][账户] │ 64px，fixed
├──────────────────────────────────────────┤
│                                          │
│   页面大标题                              │
│   页面说明                                │
│                                          │
│   ┌──────────────────────────────────┐   │
│   │ 卡片                              │   │
│   └──────────────────────────────────┘   │
│                                          │
└──────────────────────────────────────────┘

抽屉：从左侧覆盖，宽 min(288px, 80vw)，遮罩 40% scrim。
```

## 3. 尺寸与布局常量

| 名称 | 值 | 来源 | 说明 |
| --- | ---: | --- | --- |
| 顶部应用栏高度 | 64px | `--gs-app-bar-height` | 桌面与移动一致 |
| 桌面侧边栏宽度 | 288px | `--gs-drawer-width` | 展开态 |
| 折叠侧边栏宽度 | 76px | `--gs-drawer-collapsed-width` | 仅图标 |
| 内容最大宽度 | 1440px | `--gs-content-max-width` | 页面居中 |
| 页面左右边距 | `clamp(20px, 4vw, 56px)` | `--gs-page-gutter` | 桌面随视口增长 |
| 页面顶部内边距 | 32px | `--gs-space-8` | 页头与 app bar 之间 |
| 页面底部内边距 | 64px | `--gs-space-16` | 留出滚动余量 |
| 移动页面顶部 | 24px | `--gs-space-6` | ≤ 600px |
| 移动页面左右 | 16px | `--gs-space-4` | ≤ 600px |
| 移动页面底部 | 48px | `--gs-space-12` | ≤ 600px |

不要在页面里写 `padding: 32px` 之类的值；用 `--gs-space-*` 或布局常量。文档与 `src/styles.css` 的 `:root` 必须同步。

## 4. 侧边栏

### 结构

```tsx
<aside className="desktop-drawer" aria-label="主导航">
  <div className="drawer-brand">
    <mdui-avatar label={BRAND.avatarLabel} />
    <div className="brand-copy">
      <b>{BRAND.name}</b>
      <span>{BRAND.tagline}</span>
    </div>
  </div>
  <mdui-divider />
  <mdui-list>{/* mdui-list-item */}</mdui-list>
  <div className="drawer-footer">{/* 折叠按钮 */}</div>
</aside>
```

### 规则

- 品牌区固定 64px 高，与会话顶栏对齐。
- 导航项使用 `mdui-list-item`，激活态交给 `active`，不要自己画背景。
- 导航文案来自 `NAV_ITEMS`；页面不要自己拼接侧边栏。
- 桌面折叠后只保留图标。折叠按钮必须始终可见，`aria-label` 随状态变为“收起/展开导航栏”。
- 导航列表可滚动，但隐藏滚动条；当导航项多到需要滚动时，品牌区和折叠按钮仍固定。
- 移动抽屉不是新导航：复用同一份 `navigationItems`，只换容器。
- 移动抽屉宽度 `min(288px, 80vw)`；遮罩用 `scrim` 40%；点击遮罩、按 Esc、选中导航都关闭。
- 打开抽屉时把焦点送进抽屉，关闭后还给菜单按钮。模板在 `AppShell` 里做了最小实现；若产品要求完整焦点陷阱，再引入专用库，不要自己写半套。

### 不要

- 不要在页面里再放一个“侧边导航”。
- 不要把品牌名写死在 JSX；改 `BRAND`。
- 不要给导航项加自定义选中色；用 `primary-container` / `on-primary-container` 语义。

## 5. 顶部应用栏

- 高度 64px，与品牌区一致；背景默认 `background`，滚动后变 `surface-container` 并加 `--mdui-elevation-level2`。
- 右侧动作固定顺序：**文档 → 主题色 → 主题模式 → 账户入口**。图标间距 4px。
- 未滚动时，左侧不显示页面标题；页面标题在内容区以 `h2` 呈现。滚动到标题被遮住后，标题移入 app bar。
- 图标按钮必须有 `aria-label` 和 `title`；账户头像是按钮，不是装饰。
- 移动端左边增加菜单按钮；其它动作与桌面一致，不隐藏主题入口。
- app bar 不承载业务操作（保存、提交、删除）。业务操作属于页面页头或卡片。

## 6. 主题切换器

主题切换由两个入口组成：

1. **主题色菜单**（调色板图标）：5 个预设，当前项带 check，色块使用预设色。
2. **主题模式菜单**（太阳/月亮/半自动图标）：浅色 / 深色 / 跟随系统，当前项带 check。

实现要点：

- 状态由 `App` 持有，`appearance` 只包含 `{ theme, colorId }`。
- 菜单只调用 `onColorChange` / `onThemeChange`，不直接操作 DOM。
- `applyAppearance` 统一调用 `setColorScheme(hex)` 与 `setTheme(theme)`，再写 localStorage。
- `initializeAppearance()` 必须在 React 挂载前执行，避免先亮后暗。
- 设置页可以复用同一状态；任何入口修改都应立即同步。
- 主题色预设只定义 hex（这是唯一允许的字面色值），其余颜色由 MDUI 派生。
- 不要在组件里监听 `prefers-color-scheme`；`auto` 由 MDUI 处理。

```ts
export const COLOR_PRESETS = [
  { id: "indigo", label: "靛蓝", hex: "#6750a4" },
  // ...
] as const;

applyAppearance({ theme: "auto", colorId: "indigo" });
```

## 7. 页头（页面大标题）

每页只有一个页头，由 `Page` 组件产出：

```tsx
<Page
  page="overview"
  description="一句话说明。"
  actions={<mdui-button variant="filled">主操作</mdui-button>}
>
  ...
</Page>
```

规范：

- 标题字号 `clamp(1.75rem, 3vw, 2.5rem)`，字重 400，行高 1.2。
- 描述最多约 720px 宽，颜色 `on-surface-variant`，行高 1.6；控制在 2–3 行。
- 操作区靠右，与标题底部对齐；移动端改为标题在上、操作在下。
- 一页最多一个 `filled` 主操作；其余降级为 `tonal` / `outlined` / `text`。
- 标题不要包在卡片里，不要加 icon，不要使用渐变。
- **选择器契约**：壳层用 `.page > .heading h2` 找标题。绕过 `Page` 会让滚动收纳失效。

## 8. 卡片与网格

### 卡片

- 使用 `mdui-card variant="outlined"`，类名 `panel`。
- 内边距 24px，圆角 `--mdui-shape-corner-medium`（12px），背景 `surface-container-lowest`。
- 卡片头：标题 1.125rem / 500；右侧可放 1–2 个低优先级操作。
- 卡片之间用父级 `gap` 控制间距（24px），不要在卡片内部随意加 margin。
- 卡内分区用 1px `outline-variant` 分隔线或 8–12px 的 stack，不嵌套第二层 card。
- 卡片高度按内容自然增长；网格 `align-items: start`，不要拉伸出空白内区。
- 只有“整块可点击”的列表行才使用可点击容器；普通卡片不要整卡绑定点击。

### 网格

- 默认两列，`gap: 24px`；≤ 960px 变单列。
- 需要整行时给子项加 `span-full`；不要在页面里另写 `grid-template-columns`。
- 统计卡是独立的一行四列：`stats`；≤ 960px 两列，≤ 600px 单列。
- 卡片宽度不足时先换行/单列，不缩字号到 12px 以下。

## 9. 密度与留白

- 以 4px 为基线：4 / 8 / 12 / 16 / 20 / 24 / 32 / 48 / 64。
- 卡片内边距 24px；行内 padding 12–16px；控件间距 8–12px。
- 页面级区块之间 24px；页面顶部与标题 32px；底部留 64px。
- 同一列表的行高一致；不要让某一行因为长文本变成两倍高而没有说明。
- 运营型页面优先“紧凑、可扫读”，不要用大段说明占据首屏。

## 10. 排版

| 角色 | 规范 | 实现 |
| --- | --- | --- |
| 页面大标题 | `clamp(1.75rem, 3vw, 2.5rem)` / 400 / 1.2 | `.heading h2` |
| 面板标题 | 1.125rem / 500 / 1.3 | `.panel-head h3` |
| 正文 | 0.95rem / 1.6 | `.type-body`，实际页面可用 0.875–0.95rem |
| 行内说明 | 0.8rem / 1.6 / `on-surface-variant` | `.muted` |
| 元数据 | 0.72–0.78rem / `on-surface-variant` | `.row small`、`.stat small` |
| 数字 | 大号用 2rem / 400；表格数字用 tabular-nums | `.stat strong`、`.progress-meta b` |

- 字体栈为 Inter / Roboto / 系统无衬线；中文回退 Noto Sans SC。不要为单个页面引入新字体。
- 页面标题只用在一页一次；卡片内不要出现与页面标题同级的大字。
- 一段文字超过 3 行时考虑拆卡片或加摘要，不要靠缩小字号塞进去。
- 中文不使用全大写英文标签替代标题；英文缩写保留原样。

## 11. 状态与反馈

### 状态标签

| 语义 | tone | 颜色角色 | 典型文案 |
| --- | --- | --- | --- |
| 中性 / 归档 | `neutral` | `surface-container-high` | 草稿、已归档 |
| 信息 / 排队 | `info` | `primary-container` | 排队中、已同步 |
| 成功 / 完成 | `success` | `secondary-container` | 已完成、已就绪 |
| 注意 / 进行中 | `warning` | `tertiary-container` | 待确认、运行中 |
| 失败 / 危险 | `danger` | `error-container` | 失败、已取消 |

- 组合使用圆点 + 文字；圆点只是强化，`aria-hidden`。
- 状态文案使用用户语言，不直接暴露 `completed` / `failed` 等后端枚举。
- 不要把 `warning` 做成自定义黄色；MDUI 没有 warning 角色，使用 tertiary 并在文案上明确。
- 同一页面状态色不超过 4 种；多出来的状态归入中性或改用文字。

### 提示

- `Notice` 有 info / success / warning / error 四档，背景用对应 container，文字用 on-container。
- 行内错误贴近触发控件；页面级错误放在操作结果附近，不要只弹 toast。
- 成功提示可以短暂出现；失败提示必须可停留、可重试。
- 空状态见第 15 节，不要用一条 notice 替代空状态。

### 进度

- 不确定进度用 `mdui-circular-progress`；确定进度用 8px 高的进度条。
- 进度条只使用 `primary`，轨道用 `surface-container-high`；不要给不同阶段换色。
- 长任务显示阶段文案和已用时间；不要让用户只看到一个转圈。

## 12. 按钮层级

| 按钮 | Variant | 用途 | 数量 |
| --- | --- | --- | --- |
| 主操作 | `filled` | 提交、确认、创建 | 每屏 1 个 |
| 次主操作 | `tonal` | 下一步、重要但非最终 | 少量 |
| 次要操作 | `outlined` | 返回、取消、查看详情 | 可多个 |
| 低优先级 | `text` | 卡片头操作、展开 | 可多个 |
| 图标按钮 | `mdui-button-icon` | 工具、菜单、关闭 | 必须有 label |

- 按钮文案用动词，不用“确定”“好的”这类无上下文词。
- 危险操作使用 `error` 语义（文字/描边），确认对话框里才用实心红。
- 禁用状态要能解释原因；无法解释时不要用禁用，改用可点击后提示。
- 图标按钮的触摸目标至少 40×40；默认 MDUI 已满足。

## 13. 表单

- 字段宽度占满容器；整页表单 `max-width: 720px`，不要横跨整屏。
- 使用 MDUI 的 `label`、`helper`、`required`，不要自己画浮动标签。
- 短字段可以两列（≥ 600px），但错误信息必须跟随字段；窄屏一律单列。
- 保留用户输入：请求失败后不要清空表单。
- 选择类字段用 `mdui-select`，开关用 `mdui-switch`，多选用 `mdui-checkbox`；不要用原生控件混搭，除非有明确理由。
- 自定义元素事件必须通过 `components/MduiSelect.tsx`、`MduiSwitch.tsx` 桥接，不要直接依赖 React 的 `onChange`。
- 表单操作放右下；移动端改为左对齐或通栏，不要悬浮在内容上。

## 14. 表格

- 表格放在卡片内，外包 `table-scroll`；容器负责横向滚动。
- 最小宽度 720px；窄屏保留列宽并横向滚动，不把每列压成一个字。
- 表头背景 `surface-container-low`，文字 `on-surface-variant`，字号 0.75rem。
- 行高一致；数字右对齐并使用 tabular-nums；状态列用 `StatusChip`。
- 行悬停只用 `surface-container-low`；选中行才使用 `secondary-container`。
- 大表分页或虚拟滚动，不一次渲染全部记录。
- 空表显示空状态，不要只显示表头。

## 15. 空状态

```tsx
<EmptyState
  title="还没有内容"
  description="说明为什么为空，以及下一步可以做什么。"
  action={<mdui-button variant="tonal">创建第一条</mdui-button>}
/>
```

- 图标 48px 圆形底，使用 `surface-container` + `on-surface-variant`。
- 标题一句话，描述最多两行；操作最多一个。
- 空状态不是错误态；加载失败用错误提示 + 重试，不混用。

## 16. 响应式摘要

| 范围 | 外壳 | 页面 | 网格 |
| --- | --- | --- | --- |
| > 960px | 固定侧边栏 + 顶部 app bar | 左右 `clamp(20,4vw,56)` | 2 列 / 统计 4 列 |
| ≤ 960px | 侧边栏隐藏；固定移动 app bar；覆盖抽屉 | 顶部 24px | 1 列 / 统计 2 列 |
| ≤ 600px | 同上 | 左右 16px，底部 48px，标题与操作上下排 | 1 列 / 统计 1 列 |

细节见 [响应式](responsive.md)。不要在页面里写自己的媒体查询改壳层；壳层断点只应出现在 `styles.css` 的壳层区块。

## 17. 无障碍

- 所有图标按钮有 `aria-label`，需要时加 `title`。
- 导航当前项用 `active` 和 `aria-current="page"`。
- 抽屉打开时 Esc 可关、遮罩可关；焦点进入抽屉并在关闭后归还。
- 状态不只靠颜色；表格表头用 `<th scope="col">`；空表格有 caption 或说明。
- 焦点样式不能被 `outline: none` 删除；需要自定义时用 `primary` 的 2px outline。
- 文本与背景对比度达到 WCAG AA；切换 5 个主题色后重新检查。
- 尊重 `prefers-reduced-motion`：壳层过渡在减少动效下近似关闭。

## 18. 文案与语气

- 中文为主，术语保持一致：数据集、任务、模型、预测、工作流。
- 标题用名词短语；按钮用动词；提示先结论后原因。
- 不用感叹号堆情绪；不用“请稍候”作为唯一反馈。
- 时间、数量、单位要写清楚；空值统一用 `—`，不要混用 `N/A`。
- dummy 内容也要像真实内容一样有信息量，避免 `Lorem ipsum`。

## 19. Do / Don't

| Do | Don't |
| --- | --- |
| 用 `Page` + `Panel` 组合页面 | 在页面里复制侧边栏/app bar |
| 用 `surface-container-*` 做层级 | 用阴影叠加出“更高级”的卡片 |
| 一个 `filled` 主操作 | 一排全是实心按钮 |
| 状态文字 + 圆点 | 只用红/绿圆点表示状态 |
| 960px 切换移动外壳 | 在 900px 再写一套断点 |
| 表格横向滚动 | 把表格压成每格一个字符 |
| 主题色只改预设 | 在组件里写 `#6750a4` |
| 复用 `--gs-space-*` | 随手写 `margin: 13px` |

## 20. 评审清单

- [ ] 页面标题来自 `NAV_ITEMS`，且只有一个页面级 `h2`。
- [ ] 没有在页面里重新实现侧边栏、app bar、主题菜单、页头。
- [ ] 所有颜色引用 `--mdui-color-*`；无字面色值（主题预设除外）。
- [ ] 圆角使用 small / medium / large；没有第四种圆角。
- [ ] 卡片间距由父级 `gap` 控制；没有卡片内奇怪 margin。
- [ ] 主操作唯一，按钮层级清楚。
- [ ] 状态有文字；错误贴近触发点；空状态与错误态分开。
- [ ] 960px 与 390px 下无横向溢出；表格按预期滚动。
- [ ] 浅色、深色、跟随系统都检查过；主题色切换后对比度正常。
- [ ] 键盘可达；图标按钮有 label；焦点可见。
- [ ] `npm run build` 通过。
