# 响应式细则

模板只有两个断点：**960px** 切换外壳，**600px** 收紧页面边距和排版。不为单个页面增加第三套断点。

## 1. 断点

| 范围 | 名称 | 外壳 | 页面 |
| --- | --- | --- | --- |
| `> 960px` | 桌面 | 288px 固定侧边栏 + 64px app bar | 左右 `clamp(20px, 4vw, 56px)` |
| `≤ 960px` | 移动 | 侧边栏隐藏；64px fixed app bar；覆盖抽屉 | 顶部 24px；单列 |
| `≤ 600px` | 紧凑移动 | 同上 | 左右 16px、底部 48px；标题与操作上下排 |

选择 960px 的原因：

- 288px 抽屉、24px 间距和两列卡片在 961px 时每列约 300px，仍然可读。
- 视口继续变窄时，两列卡片、统计卡和表单都会显得拥挤，应切换为移动外壳。
- 侧边栏折叠到 76px 只用于桌面布局，不改变断点。

媒体查询与 JS 必须一致：

```css
@media (max-width: 960px) { ... }
```

```ts
const MOBILE_QUERY = "(max-width: 960px)";
```

CSS 和 JS 的断点值必须一致。同时使用 959 和 960 会在 960px 附近出现两套外壳或两套隐藏规则。

## 2. 桌面外壳（> 960px）

```css
.app-shell {
  display: grid;
  grid-template-columns: var(--drawer-width) minmax(0, 1fr);
  height: 100dvh;
  overflow: hidden;
}
```

- 侧边栏独占一列，内容区一列，侧边栏不随页面滚动。
- 内容区内部：顶部 app bar（64px，`position: relative`）+ 可滚动 `mdui-layout-main`。
- 桌面页面在 `#app-scroll` 内滚动，`body` 不滚动，移动端使用 `window` 滚动。
- 折叠时 `--drawer-width` 变为 76px，品牌文案和导航标签淡出，图标居中。
- 折叠状态不写入 localStorage，刷新后恢复为展开状态。切换到移动断点时自动取消折叠。

## 3. 移动外壳（≤ 960px）

- `.app-shell` 改为普通块级流，高度随内容增长。
- 桌面侧边栏和桌面 app bar `display: none`。
- 移动 app bar `position: fixed`，`z-index: 10`，高度 64px。
- `mdui-layout-main` 设置 `padding-top: 64px`，避免内容被固定顶栏遮住。
- 抽屉 `position: fixed; z-index: 21`，遮罩 `z-index: 20`，宽度 `min(288px, 80vw)`。
- 抽屉从 `translateX(-100%)` 进入，过渡时间 200ms，`prefers-reduced-motion` 下接近 0。
- 打开抽屉时，焦点进入抽屉，按 Esc、点击遮罩或选择导航都可以关闭抽屉。
- 断点切换时关闭抽屉并清除折叠状态，移动端不保留桌面折叠类。

## 4. 页面边距

| 范围 | 上 | 左右 | 下 |
| --- | ---: | ---: | ---: |
| 桌面 | 32px | `clamp(20px, 4vw, 56px)` | 64px |
| ≤ 960px | 24px | 同上 | 64px |
| ≤ 600px | 24px | 16px | 48px |

页面内容最大宽度 1440px，居中，超过 1440px 后不再拉伸，只增加两侧留白。

## 5. 页头与滚动时的标题显示

桌面：

- 页头在内容区顶部，距 app bar 32px。
- 向下滚动时，标题根据可见比例设置 opacity，逐渐淡出。
- 标题被 app bar 遮住（可见比例 ≤ 8%）时，app bar 左侧显示页面标题，并添加 `is-scrolled`（背景变为 `surface-container`，使用 elevation 2）。
- 回到顶部后，标题恢复，app bar 标题消失。

移动：

- 同样的逻辑，但使用固定的移动 app bar 和 `window` 滚动。
- 标题在 app bar 下方淡出，`is-scrolled` 后显示 app bar 标题。
- 页头在 600px 以下改为上下排列：标题和说明在上，操作在下。

实现位置：

- `src/shell/useAppChrome.ts`：监听 `#app-scroll` 与 `window` 的滚动。
- 选择器 `.page > .heading h2`：因此页面必须使用 `Page`。
- `AppShell`：根据 `isScrolled` 渲染 app bar 标题。

常见错误：

- 页面直接使用 `<h2>`，没有使用 `.heading h2` → 标题始终不收起。
- 在页面中给标题设置 `opacity` → 与壳层的透明度控制冲突。
- 只在 `window` 上监听滚动，桌面滚动 `#app-scroll` 时不会触发。

## 6. 网格

| 内容 | 桌面 | ≤ 960 | ≤ 600 |
| --- | --- | --- | --- |
| `.grid` 卡片 | 2 列 | 1 列 | 1 列 |
| `.stats` 统计 | 4 列 | 2 列 | 1 列 |
| `.integration-grid` | 2 列 | 1 列 | 1 列 |
| `.preset-grid` | auto-fit ≥ 136px | 相同 | 约 2 列（按宽度） |

- 卡片不拉伸：`.grid` 使用 `align-items: start`。
- 需要整行时给子项添加 `.span-full`，网格列数保持不变。
- 600px 以下标题、详情 dl 和排版样例改为纵向堆叠。
- 不使用 `min-width` 强制保持多列，否则会产生横向滚动条。

## 7. 表格与宽内容

- `.table-scroll` 负责横向滚动，表格 `min-width: 720px`。
- 桌面内容较宽时表格铺满，窄屏保留列宽并横向滚动，不把每列压缩到只能显示一个字符。
- 表格滚动条在卡片内，不应导致整页横向滚动。
- 图表使用 `ResponsiveContainer`（存量项目）或 100% 容器宽度，不使用固定像素宽度。
- 代码块、长 URL 和哈希使用 `overflow-wrap: anywhere` 或横向滚动，避免超出卡片范围。

## 8. 抽屉与焦点

- 菜单按钮的 `aria-expanded` 反映抽屉是否打开。
- 抽屉 `aria-hidden` 跟随状态，遮罩 `tabIndex` 在关闭时为 -1。
- 打开抽屉时，焦点移到关闭按钮，关闭时，焦点返回菜单按钮。
- 移动端抽屉中的导航项与桌面共用 `NAV_ITEMS`，不复制两套文案。
- 如果后续要求完整的 focus trap，引入专用库，避免只实现部分焦点管理。

## 9. 触摸与无障碍

- 图标按钮至少 40×40，间距 4–8px，避免误触。
- 导航项整行可点，高度不少于 48px。
- 抽屉宽度不超过 80vw，保证右侧仍能看到遮罩。
- 表单控件在 600px 以下使用单列，按钮可以换行，文字不被裁切。
- 横屏手机也按 ≤ 960px 处理，不额外添加 orientation 分支。

## 10. 动效

- 抽屉/折叠使用 `--mdui-motion-duration-short4`（200ms）与 `--mdui-motion-easing-standard`。
- 标题 opacity 使用 `--mdui-motion-duration-short2`（100ms）与 `--mdui-motion-easing-linear`。
- `prefers-reduced-motion: reduce` 下壳层过渡接近关闭，标题不做淡出动画。
- 仅对 `height` 和 `grid-template-columns` 使用布局动画，其他大布局属性不加长动画。

## 11. 测试宽度

至少覆盖：

| 宽度 | 设备类型 | 检查重点 |
| --- | --- | --- |
| 1440 | 桌面 | 内容宽度上限 1440、两列、滚动时 app bar 显示标题 |
| 1200 | 小桌面 | 卡片不挤、表格不溢出 |
| 1024 | 平板横屏 | 仍使用桌面外壳；两列卡片是否可读 |
| 960 | 断点 | 应切换为移动外壳，不能同时出现两套 |
| 768 | 平板竖屏 | 单列、抽屉、固定 app bar |
| 600 | 大手机 | 边距收紧，标题和操作上下排列 |
| 390 | 手机 | 5 个顶栏图标和菜单按钮不溢出 |
| 320 | 窄手机 | 抽屉 80vw、按钮换行、没有横向滚动 |

每个宽度检查：

- [ ] 没有横向滚动条（表格内部滚动除外）。
- [ ] 顶栏图标不被裁切，标题省略号正常。
- [ ] 抽屉可以打开和关闭，Esc 和遮罩有效。
- [ ] 滚动后页头标题收起。
- [ ] 卡片、统计和表格的列数符合预期。
- [ ] 浅色和深色下边框和文字都可读。

## 12. 常见问题

| 现象 | 原因 | 修复 |
| --- | --- | --- |
| 960px 同时出现侧边栏和移动栏 | CSS 和 JS 的断点混用 959 和 960 | 统一使用 960 |
| 移动端内容被顶栏遮住 | 未设置 `padding-top: 64px` | 在 `mdui-layout-main` 上设置 |
| 桌面滚动时 app bar 标题不出现 | 页面没有使用 `.page > .heading h2` | 使用 `Page` 组件 |
| 移动端仍保留折叠状态 | 断点切换时未重置 | 在 `useAppChrome` 中重置 |
| 抽屉关闭后焦点丢失 | 未记录之前的焦点 | 打开和关闭时保存并返回焦点 |
| 表格使页面出现横向溢出 | 表格缺少滚动容器 | 使用 `.table-scroll` 包裹 |
| 卡片被拉伸后出现空白 | 网格默认使用 stretch | `align-items: start` |
| 手机顶栏图标溢出 | 操作过多或标题过长 | 限制标题宽度、减少操作，或将部分操作收入菜单 |
| 深色模式下边框消失 | 使用了字面浅灰色值 | `outline-variant` token |

## 13. 完成标准

- [ ] 在 959px 和 961px 各检查一次。
- [ ] 390px 与 320px 没有横向溢出。
- [ ] 抽屉、焦点、Esc 和遮罩都正常工作。
- [ ] 桌面和移动端的滚动标题都正常。
- [ ] 表格只在自身容器内滚动。
- [ ] reduced-motion 模式下没有长动画。
