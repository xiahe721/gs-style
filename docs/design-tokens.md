# 设计令牌（MDUI Design Tokens）

> **本项目的硬性规则：界面样式必须遵守 MDUI design token。**
> 除了 `src/appearance.ts` 里的主题色预设，任何 CSS / TSX 都不允许写字面颜色值。颜色、圆角、阴影、状态层、动效都必须引用 `--mdui-*` 变量。字号以 MDUI typescale 为参考，允许的覆盖见第 5 节，且必须写进文档。

## 1. 为什么必须用 token

MDUI 2 按 Material Design 3 在运行时生成两套颜色方案：

- `setTheme("light" | "dark" | "auto")` 切换 `mdui-theme-*` 类名。
- `setColorScheme(seedHex)` 根据一个种子色生成 primary / secondary / tertiary / error 的浅色与深色变体。
- 所有组件通过 `--mdui-color-*` 读取当前方案。

如果组件中直接使用 `#6750a4`：

- 深色模式下它会失效或对比度不足。
- 切换主题色预设时它不会跟着变。
- 同一语义出现多套色值，评审无法判断哪个是“主色”。
- 以后升级 MDUI 或调整种子色时，需要逐个组件修改。

因此，先确定语义角色，再选择 token，然后应用到组件，不根据颜色外观直接写值。

## 2. token 的形式

### 2.1 颜色是 RGB 三元组

MDUI 的颜色 token 保存 `R`、`G`、`B` 三个通道，不能直接当作完整的 `rgb()` 使用：

```css
/* 正确 */
color: rgb(var(--mdui-color-on-surface));
background: rgb(var(--mdui-color-surface-container));

/* 带透明度：alpha 只能加在 rgba 外层 */
border: 1px solid rgba(var(--mdui-color-on-surface), 0.24);

/* 错误：token 不能当作颜色值直接使用 */
color: var(--mdui-color-on-surface);
background: var(--mdui-color-primary);
```

### 2.2 token 由主题类切换

```html
<html class="mdui-theme-light mdui-custom-color-scheme-...">
```

- `setTheme` 负责 `mdui-theme-light` / `mdui-theme-dark` / `mdui-theme-auto`。
- `setColorScheme` 负责自定义色板类。
- 业务代码不手动添加这些类，也不监听 `prefers-color-scheme`。

### 2.3 唯一允许的字面颜色值

`src/appearance.ts` 的 `COLOR_PRESETS.hex`。它只是传给 `setColorScheme` 的种子色，不直接出现在组件样式中。色块预览可以使用这个 hex，因为它表示预设本身的颜色。

## 3. 颜色角色

### 3.1 基础与表面

| Token | 用途 | 不适用的场景 |
| --- | --- | --- |
| `background` | 应用最底层背景 | 卡片内部 |
| `on-background` | 底层背景上的正文 | 卡片内正文（应使用 `on-surface`） |
| `surface` | 最高层表面、输入框底 | 大面积页面背景 |
| `surface-container-lowest` | 卡片底（Panel） | 页面背景 |
| `surface-container-low` | 次级区域、表头、行悬停 | 主卡片底 |
| `surface-container` | 统计卡、notice info、分组底 | 主页面背景 |
| `surface-container-high` | 状态胶囊、进度轨道 | 大卡片 |
| `surface-container-highest` | 需要更强区分的局部 | 普通正文背景 |
| `on-surface` | 卡片/表面上的主文字 | 底层背景正文 |
| `on-surface-variant` | 说明、元数据、次级文字 | 主标题 |
| `outline` | 输入框边框、强分隔 | 卡片描边（用 `outline-variant`） |
| `outline-variant` | 卡片描边、分隔线、行边框 | 强调 |
| `inverse-surface` / `inverse-on-surface` | 反色块、代码块、深浅色反转提示 | 普通正文 |
| `scrim` | 抽屉遮罩 | 文本背景 |
| `shadow` | 阴影颜色（通常由 elevation token 组合） | 文本 |

### 3.2 强调色

| Token | 语义 | 典型用途 |
| --- | --- | --- |
| `primary` | 品牌主色、最高优先级 | 主按钮、进度填充、焦点环 |
| `on-primary` | primary 上的文字和图标 | filled 按钮文字 |
| `primary-container` | 主色浅容器 | info 状态、选中底色、步骤编号 |
| `on-primary-container` | 主色容器上的文字 | info 状态文字 |
| `secondary` | 次级强调 | 少量强调、图表第二系列 |
| `secondary-container` | 完成/次强调容器 | success 状态、完成行 |
| `on-secondary-container` | 其上文字 | success 状态文字 |
| `tertiary` | 第三强调 | 图表第三系列、少量标签 |
| `tertiary-container` | 第三容器 | warning 和进行中状态 |
| `on-tertiary-container` | 其上文字 | warning 状态文字 |
| `error` | 错误、破坏性 | 错误文字、危险按钮 |
| `error-container` | 错误容器 | 失败状态、错误提示底 |
| `on-error-container` | 其上文字 | 错误提示文字 |
| `inverse-primary` | 反色主色 | 深色表面上的品牌强调 |

### 3.3 状态与颜色对照（模板约定）

MDUI 没有独立的 `warning` 与 `success` 角色。模板使用以下固定对照，各页面不自行定义状态色：

| 业务状态 | 语义 | 容器 | 文字 |
| --- | --- | --- | --- |
| 草稿、归档、未知 | neutral | `surface-container-high` | `on-surface-variant` |
| 排队、已同步、信息 | info | `primary-container` | `on-primary-container` |
| 完成、就绪、成功 | success | `secondary-container` | `on-secondary-container` |
| 待确认、运行中、注意 | warning | `tertiary-container` | `on-tertiary-container` |
| 失败、取消、破坏性 | danger | `error-container` | `on-error-container` |

> `warning` 使用 tertiary 是**约定**，不代表“黄色警告”。状态必须带文字，颜色只用于强化。

## 4. 形状

| Token | 值 | 用途 |
| --- | ---: | --- |
| `--mdui-shape-corner-none` | 0 | 贴边区域 |
| `--mdui-shape-corner-extra-small` | 4px | 小标签、代码块 |
| `--mdui-shape-corner-small` | 8px | 行、提示、输入框、紧凑按钮 |
| `--mdui-shape-corner-medium` | 12px | 卡片、统计卡 |
| `--mdui-shape-corner-large` | 16px | 少量需要突出显示的容器（hero、登录卡） |
| `--mdui-shape-corner-extra-large` | 28px | 对话框/大面板（按需） |
| `--mdui-shape-corner-full` | 1000rem | 胶囊、圆形按钮 |

模板在 `:root` 覆盖了 small / medium / large 为 8 / 12 / 16px，与 GearSense 保持一致。局部样式不再使用 `border-radius: 10px`，应取最接近的 token。

## 5. 字体层级（Typescale）

MDUI 的字号由四个变量组成：size / line-height / tracking / weight。

| 角色 | 变量前缀 | 大小 | 行高 | 用途 |
| --- | --- | ---: | ---: | --- |
| Display Large | `--mdui-typescale-display-large-*` | 57px | 64px | 极少使用 |
| Headline Large | `--mdui-typescale-headline-large-*` | 32px | 40px | 可作为页面大标题 |
| Headline Medium | `--mdui-typescale-headline-medium-*` | 28px | 36px | 页面标题（移动） |
| Title Large | `--mdui-typescale-title-large-*` | 22px | 28px | 大卡片标题 |
| Title Medium | `--mdui-typescale-title-medium-*` | 16px | 24px | 面板标题、表头 |
| Body Large | `--mdui-typescale-body-large-*` | 16px | 24px | 长正文 |
| Body Medium | `--mdui-typescale-body-medium-*` | 14px | 20px | 默认正文 |
| Body Small | `--mdui-typescale-body-small-*` | 12px | 16px | 元数据 |
| Label Large | `--mdui-typescale-label-large-*` | 14px | 20px | 按钮 |
| Label Medium | `--mdui-typescale-label-medium-*` | 12px | 16px | 状态胶囊 |

模板的页面标题使用 `clamp(1.75rem, 3vw, 2.5rem)`（28–40px），与 GearSense 一致，这是少量允许的覆盖，不引入第三套字体规则。其余字号优先使用上面的角色，日常操作页面的紧凑覆盖见 5.1。

### 5.1 允许的字号覆盖清单

| 角色 | 值 | 理由 | 位置 |
| --- | ---: | --- | --- |
| 页面大标题 | `clamp(1.75rem, 3vw, 2.5rem)` | GearSense 的页面标题比例；移动端仍有层级 | `.heading h2` |
| 面板标题 | 1.125rem | 比 title-medium 略大，增强卡片头的层级 | `.panel-head h3` |
| 统计数字 | 2rem | 与 headline-large 一致，便于快速浏览 | `.stat strong`、`.type-display` |
| 正文和说明 | 0.8–0.95rem | 日常操作页面需要更紧凑的排版，便于快速浏览 | `.muted`、`.row small` |
| 元数据 | 0.72–0.78rem | 时间、单位、辅助说明的次级文字 | `.stat small`、`.type-caption` |

这张表列出允许的覆盖。新增字号前先确认能否使用现有角色，不能使用现有角色时，先更新本表和 [样式指南](style-guide.md) 第 10 节，再写入 CSS。

```css
font-size: var(--mdui-typescale-body-medium-size);
line-height: var(--mdui-typescale-body-medium-line-height);
letter-spacing: var(--mdui-typescale-body-medium-tracking);
font-weight: var(--mdui-typescale-body-medium-weight);
```

使用 size 时也要设置 line-height / tracking。

## 6. 阴影

| Token | 用途 |
| --- | --- |
| `--mdui-elevation-level0` | 平面，默认卡片 |
| `--mdui-elevation-level1` | 轻微抬升、表头 |
| `--mdui-elevation-level2` | 滚动状态下的 app bar、浮层 |
| `--mdui-elevation-level3` | 菜单、下拉 |
| `--mdui-elevation-level4` | 对话框 |
| `--mdui-elevation-level5` | 最高浮层 |

- 卡片优先使用描边（`outlined`），不使用阴影表示层级。
- 只有浮层（菜单、对话框、滚动状态下的 app bar）使用 elevation。
- 不使用 `box-shadow: 0 2px 8px rgba(0,0,0,.2)`，阴影颜色由 `shadow` token 组合。

## 7. 动效

| Token | 用途 |
| --- | --- |
| `--mdui-motion-duration-short2` | 100ms，状态变化 |
| `--mdui-motion-duration-short4` | 200ms，抽屉/折叠 |
| `--mdui-motion-duration-medium2` | 300ms，较大位移 |
| `--mdui-motion-easing-standard` | 默认标准曲线 |
| `--mdui-motion-easing-emphasized` | 强调出现 |
| `--mdui-motion-easing-standard-decelerate` | 进入 |
| `--mdui-motion-easing-standard-accelerate` | 退出 |

- 抽屉和折叠使用 `--mdui-motion-duration-short4`（200ms），品牌和导航标签淡出使用 short3（150ms）。
- 超过 300ms 的动画只用于大范围布局变化，不用于悬停。
- `prefers-reduced-motion: reduce` 下把壳层过渡时长设为 0.01ms。

## 8. 状态层（State Layer）

| Token | 值 | 用途 |
| --- | ---: | --- |
| `--mdui-state-layer-hover` | 0.08 | 悬停 |
| `--mdui-state-layer-focus` | 0.12 | 键盘焦点 |
| `--mdui-state-layer-pressed` | 0.12 | 按下 |
| `--mdui-state-layer-dragged` | 0.16 | 拖拽 |

组件内部已经处理状态层，需要为自定义可点击容器叠加状态层时，使用 `rgba(var(--mdui-color-on-surface), var(--mdui-state-layer-hover))`，不写固定透明度。

## 9. 断点

| Token | 值 | 用途 |
| --- | ---: | --- |
| `--mdui-breakpoint-xs` | 0 | 手机 |
| `--mdui-breakpoint-sm` | 600 | 紧凑边距 |
| `--mdui-breakpoint-md` | 840 | 平板（本模板不单独使用） |
| `--mdui-breakpoint-lg` | 1080 | 桌面 |
| `--mdui-breakpoint-xl` | 1440 | 内容最大宽度 |
| `--mdui-breakpoint-xxl` | 1920 | 超宽屏（不新增布局） |

模板使用 **960px** 作为桌面和移动外壳的切换点，因为 288px 抽屉和两列卡片在这个宽度以下会过窄，600px 用于收紧页面边距。媒体查询不能读取 CSS 变量，所以数值在 `styles.css` 和 `useAppChrome.ts` 各写一次，必须保持一致。

## 10. 常用写法

### 卡片

```css
[classname~="panel"] {
  padding: var(--gs-space-6);
  border-radius: var(--mdui-shape-corner-medium);
  background: rgb(var(--mdui-color-surface-container-lowest));
}
```

### 分隔线

```css
border-bottom: 1px solid rgb(var(--mdui-color-outline-variant));
```

### 焦点环

```css
outline: 2px solid rgb(var(--mdui-color-primary));
outline-offset: 2px;
```

### 选中行

```css
background: rgb(var(--mdui-color-secondary-container));
color: rgb(var(--mdui-color-on-secondary-container));
```

### 进度

```css
.progress-track { background: rgb(var(--mdui-color-surface-container-high)); }
.progress-fill { background: rgb(var(--mdui-color-primary)); }
```

### 反色代码块

```css
background: rgb(var(--mdui-color-inverse-surface));
color: rgb(var(--mdui-color-inverse-on-surface));
```

## 11. 主题色预设

```ts
export const COLOR_PRESETS = [
  { id: "indigo", label: "靛蓝", hex: "#6750a4" },
  { id: "blue", label: "蓝色", hex: "#0061a4" },
  { id: "teal", label: "青绿色", hex: "#006a60" },
  { id: "rose", label: "玫红", hex: "#984061" },
  { id: "amber", label: "琥珀", hex: "#795900" },
] as const;
```

新增预设时：

1. 选一个中等明度、足够饱和的种子色，不使用接近黑或白的颜色。
2. 在浅色和深色下分别检查 primary、on-primary、container 的对比度。
3. 只增加一条预设，不在组件中补充“这个预设专用”的颜色。
4. 检查菜单色块、按钮、状态、图表在 5 套预设下都可读。
5. 更新 `docs/style-guide.md` 的主题预设数量说明（如果存在）。

## 12. 审查方法

在仓库根目录执行：

```bash
# 字面颜色值（应只匹配 appearance.ts 与 favicon）
rg -n '#[0-9a-fA-F]{3,8}' src public --glob '!*.svg'

# 字面 rgb/rgba 值（应只出现 rgb(var(--mdui-...)) / rgba(var(--mdui-...), alpha)）
rg -n 'rgb\(|rgba\(' src

# 圆角与阴影（应只引用 token）
rg -n 'border-radius|box-shadow' src/styles.css

# 自定义 media query（壳层断点应只出现在 styles.css 与 useAppChrome.ts）
rg -n '@media' src/styles.css
```

手动检查：

- 把系统切到深色，再逐页检查文字、边框、状态、图表。
- 依次切换 5 个主题色，重点检查 filled 按钮、选中行、info 和 success 状态。
- 使用浏览器开发者工具的 Contrast 检查器抽查正文与按钮。
- 使用键盘 Tab 逐个访问菜单、抽屉、表单和表格操作。

## 13. 旧样式替换对照

| 旧写法 | 替换为 |
| --- | --- |
| `#fff` / `white` 页面背景 | `rgb(var(--mdui-color-background))` |
| `#fff` 卡片底 | `rgb(var(--mdui-color-surface-container-lowest))` |
| `#f5f5f5` 分组底 | `rgb(var(--mdui-color-surface-container))` |
| `#e0e0e0` 边框 | `rgb(var(--mdui-color-outline-variant))` |
| `#666` 说明文字 | `rgb(var(--mdui-color-on-surface-variant))` |
| `#333` 正文 | `rgb(var(--mdui-color-on-surface))` |
| 品牌紫 `#6750a4` | `rgb(var(--mdui-color-primary))` |
| 紫色浅底 `#eaddff` | `rgb(var(--mdui-color-primary-container))` |
| 错误红 `#b3261e` | `rgb(var(--mdui-color-error))` |
| `border-radius: 8px` | `var(--mdui-shape-corner-small)` |
| `border-radius: 12px` | `var(--mdui-shape-corner-medium)` |
| `box-shadow: 0 2px 8px ...` | `var(--mdui-elevation-level2)`（仅浮层） |
| `transition: .2s ease` | `var(--mdui-motion-duration-short4) var(--mdui-motion-easing-standard)` |
| `font-size: 14px` | `var(--mdui-typescale-body-medium-size)` + 对应行高 |

## 14. 反模式

| 反模式 | 为什么错 | 正确做法 |
| --- | --- | --- |
| `color: var(--mdui-color-primary)` | token 是 RGB 三元组，不能当作颜色值 | `rgb(var(--mdui-color-primary))` |
| `background: #6750a4` | 深色模式与预设切换失效 | 使用语义 token |
| 为深色模式写一套 `[data-theme=dark]` 覆盖 | 会与 MDUI 主题并存，形成两套主题 | 交给 `setTheme` |
| 使用 `secondary` 表示错误 | 语义错误 | `error` |
| 使用 `tertiary` 作为“黄色警告” | MDUI 没有 warning 角色，颜色不保证 | tertiary 加明确文案 |
| 使用阴影堆叠层级 | 增加视觉噪声，深色模式下更明显 | 描边和 surface 层级 |
| 为每个页面添加 `@media` 修改壳层 | 断点不一致 | 只修改 `styles.css` 壳层区块 |
| 新增 `--brand-purple` 等变量 | 再建一套主题系统 | 扩展 `COLOR_PRESETS` |
| 在 TSX 中内联 `style={{ color: "#..." }}` | 跳过审查 | 使用 class 和 token |
| 使用 `!important` 覆盖 MDUI 的 shadow DOM | 升级时容易失效 | 使用 `::part()` 或 token |

## 15. 完成标准

- [ ] `rg` 审查没有新增字面颜色值，例外只有主题预设与 favicon。
- [ ] 所有 `rgb()` / `rgba()` 的第一个参数都是 `var(--mdui-color-*)`。
- [ ] 圆角、阴影、动效均引用 token 或文档中定义的常量。
- [ ] 浅色、深色和 5 套主题色均检查。
- [ ] 没有第二套主题类，也没有 `data-theme` 分支。
- [ ] 主题切换后刷新页面不闪烁。
