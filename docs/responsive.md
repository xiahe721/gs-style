# 响应式细则

模板只有两个断点：**960px** 切换外壳，**600px** 收紧页面边距与排版。不要为某个页面再加第三套断点。

## 1. 断点

| 范围 | 名称 | 外壳 | 页面 |
| --- | --- | --- | --- |
| `> 960px` | 桌面 | 288px 固定侧边栏 + 64px app bar | 左右 `clamp(20px, 4vw, 56px)` |
| `≤ 960px` | 移动 | 侧边栏隐藏；64px fixed app bar；覆盖抽屉 | 顶部 24px；单列 |
| `≤ 600px` | 紧凑移动 | 同上 | 左右 16px、底部 48px；标题与操作上下排 |

为什么是 960：

- 288px 抽屉 + 24px 间距 + 两列卡片，在 961px 时每列约 300px，仍可读；
- 再窄下去，两列卡片、统计卡、表单都会挤；不如直接切移动外壳。
- 侧边栏折叠到 76px 只是桌面态操作，不改变断点。

媒体查询与 JS 必须一致：

```css
@media (max-width: 960px) { ... }
```

```ts
const MOBILE_QUERY = "(max-width: 960px)";
```

不要一边写 959、一边写 960；这会产生 1px 的双外壳或双隐藏。

## 2. 桌面外壳（> 960px）

```css
.app-shell {
  display: grid;
  grid-template-columns: var(--drawer-width) minmax(0, 1fr);
  height: 100dvh;
  overflow: hidden;
}
```

- 侧边栏独占一列，内容区一列；侧边栏不随页面滚动。
- 内容区内部：顶部 app bar（64px，`position: relative`）+ 可滚动 `mdui-layout-main`。
- 页面滚动发生在 `#app-scroll`，不是 `body`。移动端才滚 `window`。
- 折叠时 `--drawer-width` 变为 76px，品牌文案和导航标签淡出；图标居中。
- 折叠状态不持久化；刷新恢复展开。跨到移动断点时自动取消折叠。

## 3. 移动外壳（≤ 960px）

- `.app-shell` 改为普通块级流；高度随内容增长。
- 桌面侧边栏和桌面 app bar `display: none`。
- 移动 app bar `position: fixed`，`z-index: 10`，高度 64px。
- `mdui-layout-main` 加 `padding-top: 64px`，避免内容被固定栏遮住。
- 抽屉 `position: fixed; z-index: 21`，遮罩 `z-index: 20`；宽度 `min(288px, 80vw)`。
- 抽屉从 `translateX(-100%)` 进入，200ms；`prefers-reduced-motion` 下近似瞬时。
- 打开抽屉时：焦点进抽屉、Esc 关闭、点击遮罩关闭、选择导航关闭。
- 断点切换时关闭抽屉并清掉折叠状态；不要在移动端保留桌面折叠类。

## 4. 页面边距

| 范围 | 上 | 左右 | 下 |
| --- | ---: | ---: | ---: |
| 桌面 | 32px | `clamp(20px, 4vw, 56px)` | 64px |
| ≤ 960px | 24px | 同上 | 64px |
| ≤ 600px | 24px | 16px | 48px |

页面内容最大宽度 1440px，居中；超过 1440px 后不再拉伸，只增加两侧留白。

## 5. 页头与标题收纳

桌面：

- 页头在内容区顶部，距 app bar 32px。
- 向下滚动，标题逐渐淡出（按可见比例设置 opacity）。
- 标题被 app bar 遮住（可见比例 ≤ 8%）时，app bar 左侧出现页面标题，并加 `is-scrolled`（背景变 `surface-container` + elevation 2）。
- 回到顶部，标题恢复，app bar 标题消失。

移动：

- 同样的逻辑，但使用固定的移动 app bar 和 `window` 滚动。
- 标题在 app bar 下方淡出；`is-scrolled` 后显示 app bar 标题。
- 页头在 600px 以下改为上下排：标题/说明在上，操作在下。

实现位置：

- `src/shell/useAppChrome.ts`：监听 `#app-scroll` 与 `window` 的滚动；
- 选择器 `.page > .heading h2`：这就是页面必须用 `Page` 的原因；
- `AppShell`：根据 `isScrolled` 渲染 app bar 标题。

常见错误：

- 页面自己写 `<h2>` 而不是 `.heading h2` → 标题永远不收纳。
- 在页面里给标题设 `opacity` → 与壳层冲突。
- 只在 `window` 上监听滚动，桌面却滚 `#app-scroll` → 桌面不触发。

## 6. 网格

| 内容 | 桌面 | ≤ 960 | ≤ 600 |
| --- | --- | --- | --- |
| `.grid` 卡片 | 2 列 | 1 列 | 1 列 |
| `.stats` 统计 | 4 列 | 2 列 | 1 列 |
| `.integration-grid` | 2 列 | 1 列 | 1 列 |
| `.preset-grid` | auto-fit ≥ 136px | 同左 | 2 列左右（按宽度） |

- 卡片不拉伸：`.grid` 使用 `align-items: start`。
- 需要整行时给子项 `.span-full`，不要改网格列数。
- 600px 以下标题、详情 dl、排版样例改为纵向堆叠。
- 不要用 `min-width` 强行保持多列；溢出会变成横向滚动条。

## 7. 表格与宽内容

- `.table-scroll` 负责横向滚动；表格 `min-width: 720px`。
- 桌面内容宽时表格铺满；窄屏保留列宽并滚动，不缩成每格一个字符。
- 表格滚动条在卡片内，不应导致整页横向滚动。
- 图表用 `ResponsiveContainer`（存量项目）或容器宽度 100%；不要固定像素宽。
- 代码块、长 URL、哈希用 `overflow-wrap: anywhere` 或横向滚动，不撑破卡片。

## 8. 抽屉与焦点

- 菜单按钮 `aria-expanded` 反映开合。
- 抽屉 `aria-hidden` 跟随状态；遮罩 `tabIndex` 在关闭时为 -1。
- 打开：焦点移到关闭按钮；关闭：焦点还给菜单按钮。
- 移动端 drawer 内导航项与桌面共用 `NAV_ITEMS`，不复制两套文案。
- 如果后续要求完整 focus trap，引入专用库；不要只做一半。

## 9. 触摸与可达性

- 图标按钮至少 40×40；间距 4–8px，避免误触。
- 导航项整行可点，高度不少于 48px。
- 抽屉宽度不超过 80vw，保证右侧仍能看到遮罩。
- 表单控件在 600px 以下单列；按钮可换行，不裁切文字。
- 横屏手机同样按 ≤ 960px 处理，不额外写 orientation 分支。

## 10. 动效

- 抽屉/折叠使用 `--mdui-motion-duration-short4`（200ms）与 `--mdui-motion-easing-standard`。
- 标题 opacity 使用 `--mdui-motion-duration-short2`（100ms）与 `--mdui-motion-easing-linear`。
- `prefers-reduced-motion: reduce` 下壳层过渡接近关闭；标题不做淡出动画。
- 不要给 `height` / `grid-template-columns` 之外的大布局属性加长动画。

## 11. 测试矩阵

至少覆盖：

| 宽度 | 设备类比 | 重点 |
| --- | --- | --- |
| 1440 | 桌面 | 内容 1440 上限、两列、app bar 收纳 |
| 1200 | 小桌面 | 卡片不挤、表格不溢出 |
| 1024 | 平板横屏 | 仍是桌面外壳；两列是否可读 |
| 960 | 断点 | 应切移动外壳，不能同时出现两套 |
| 768 | 平板竖屏 | 单列、抽屉、固定 app bar |
| 600 | 大手机 | 边距收紧、标题上下排 |
| 390 | 手机 | 5 个顶栏图标 + 菜单按钮不溢出 |
| 320 | 窄手机 | 抽屉 80vw、按钮换行、无横向滚动 |

每个宽度检查：

- [ ] 没有横向滚动条（表格内部滚动除外）。
- [ ] 顶栏图标不被裁切，标题省略号正常。
- [ ] 抽屉可开、可关、Esc/遮罩有效。
- [ ] 页头标题在滚动后收纳。
- [ ] 卡片、统计、表格按预期列数。
- [ ] 浅色/深色下边框和文字都可读。

## 12. 常见问题

| 现象 | 原因 | 修复 |
| --- | --- | --- |
| 960px 同时出现侧边栏和移动栏 | CSS/JS 断点写成 959/960 混用 | 统一 960 |
| 移动端内容被顶栏遮住 | 忘记 `padding-top: 64px` | 在 `mdui-layout-main` 上加 |
| 桌面滚动标题不出现 | 页面不是 `.page > .heading h2` | 用 `Page` 组件 |
| 移动端仍保留折叠态 | 断点切换没重置 | `useAppChrome` 里重置 |
| 抽屉关闭后焦点丢失 | 没有记录 previous focus | 打开/关闭时保存并归还 |
| 表格把页面撑宽 | 表格没有滚动容器 | 外包 `.table-scroll` |
| 卡片高度被拉出空白 | 网格默认 stretch | `align-items: start` |
| 手机顶栏图标溢出 | 动作太多/标题太长 | 限制标题宽度、减少动作或折叠为菜单 |
| 深色下边框消失 | 用了字面浅灰 | `outline-variant` token |

## 13. 完成标准

- [ ] 960px 两侧各检查一次（959 与 961）。
- [ ] 390px 与 320px 无横向溢出。
- [ ] 抽屉、焦点、Esc、遮罩全部可用。
- [ ] 滚动标题在桌面与移动都工作。
- [ ] 表格只在自己的容器内滚动。
- [ ] reduced-motion 下没有长动画。
