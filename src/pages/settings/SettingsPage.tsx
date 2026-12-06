import { createElement } from "react";
import { BRAND } from "../../app/brand";
import {
  COLOR_PRESETS,
  DEFAULT_APPEARANCE,
  findColorPreset,
} from "../../appearance";
import type {
  Appearance,
  ColorPresetId,
  ThemePreference,
} from "../../appearance";
import { MduiSelect } from "../../components/MduiSelect";
import { Notice } from "../../components/Notice";
import { Page } from "../../components/Page";
import { Panel } from "../../components/Panel";

const THEME_LABELS: Record<ThemePreference, string> = {
  light: "浅色模式",
  dark: "深色模式",
  auto: "跟随系统",
};

export function SettingsPage({
  appearance,
  onThemeChange,
  onColorChange,
  onResetAppearance,
}: {
  appearance: Appearance;
  onThemeChange: (theme: ThemePreference) => void;
  onColorChange: (colorId: ColorPresetId) => void;
  onResetAppearance: () => void;
}) {
  const activePreset = findColorPreset(appearance.colorId);

  return (
    <Page
      page="settings"
      description="设置页演示同一份外观状态如何被多个入口共用：右上角菜单和这里的控件读取、修改同一个 App 状态，任何一处修改都会立即生效并保存到 localStorage。"
    >
      <div className="grid">
        <Panel title="外观偏好">
          <div className="form">
            <MduiSelect
              label="主题模式"
              variant="outlined"
              value={appearance.theme}
              onChange={(event) => {
                const value = String(event.target.value ?? "");
                if (value === "light" || value === "dark" || value === "auto") {
                  onThemeChange(value);
                }
              }}
            >
              <mdui-menu-item value="light">浅色模式</mdui-menu-item>
              <mdui-menu-item value="dark">深色模式</mdui-menu-item>
              <mdui-menu-item value="auto">跟随系统</mdui-menu-item>
            </MduiSelect>

            <div className="field-block">
              <span className="field-label">主题色</span>
              <div className="preset-grid">
                {COLOR_PRESETS.map((preset) => {
                  const selected = preset.id === activePreset.id;
                  return (
                    <mdui-button
                      key={preset.id}
                      variant={selected ? "tonal" : "outlined"}
                      onClick={() => onColorChange(preset.id)}
                    >
                      <span
                        slot="icon"
                        className="color-swatch"
                        style={{ backgroundColor: preset.hex }}
                        aria-hidden="true"
                      />
                      {preset.label}
                      {selected &&
                        createElement("mdui-icon-check", {
                          slot: "end-icon",
                        })}
                    </mdui-button>
                  );
                })}
              </div>
            </div>

            <dl className="detail-list">
              <div>
                <dt>当前模式</dt>
                <dd>{THEME_LABELS[appearance.theme]}</dd>
              </div>
              <div>
                <dt>当前主题色</dt>
                <dd>
                  <span
                    className="color-swatch inline-swatch"
                    style={{ backgroundColor: activePreset.hex }}
                    aria-hidden="true"
                  />
                  {activePreset.label}
                </dd>
              </div>
              <div>
                <dt>默认值</dt>
                <dd>
                  {THEME_LABELS[DEFAULT_APPEARANCE.theme]} ·{" "}
                  {findColorPreset(DEFAULT_APPEARANCE.colorId).label}
                </dd>
              </div>
            </dl>

            <div className="form-actions">
              <mdui-button variant="outlined" onClick={onResetAppearance}>
                {createElement("mdui-icon-refresh", { slot: "icon" })}
                恢复默认外观
              </mdui-button>
            </div>
          </div>
          <Notice>
            主题色只传给 MDUI 的 setColorScheme，页面和组件中不出现第二套颜色值。
          </Notice>
        </Panel>

        <Panel title="模板信息">
          <dl className="detail-list">
            <div>
              <dt>应用名</dt>
              <dd>{BRAND.name}</dd>
            </div>
            <div>
              <dt>副标题</dt>
              <dd>{BRAND.tagline}</dd>
            </div>
            <div>
              <dt>技术栈</dt>
              <dd>React 18 · TypeScript · Vite 6 · MDUI 2</dd>
            </div>
            <div>
              <dt>样式入口</dt>
              <dd>
                <code>src/styles.css</code>
              </dd>
            </div>
            <div>
              <dt>断点</dt>
              <dd>960px 移动外壳 · 600px 紧凑边距</dd>
            </div>
            <div>
              <dt>设计令牌</dt>
              <dd>全部取自 --mdui-color-*、shape、elevation 和 typescale</dd>
            </div>
          </dl>
          <p className="muted">
            复制模板后，把品牌名、副标题和文档地址集中修改在 src/app/brand.ts 中。
          </p>
        </Panel>

        <div className="span-full">
          <Panel title="接入现有应用">
            <div className="integration-grid">
              <div>
                <h4>先接入外壳，再替换页面</h4>
                <ol className="step-list">
                  <li className="step-item">
                    <span className="step-index">1</span>
                    <div>
                      <b>保留路由和深链接</b>
                      <p>把现有路由对应到 NAV_ITEMS，先让侧边栏可用。</p>
                    </div>
                  </li>
                  <li className="step-item">
                    <span className="step-index">2</span>
                    <div>
                      <b>逐页替换页头和卡片</b>
                      <p>页面只保留自身的查询、状态和内容区域。</p>
                    </div>
                  </li>
                  <li className="step-item">
                    <span className="step-index">3</span>
                    <div>
                      <b>清理硬编码颜色</b>
                      <p>
                        把旧 CSS 颜色替换为 MDUI 语义 token，再删除重复外壳。
                      </p>
                    </div>
                  </li>
                </ol>
              </div>
              <div>
                <h4>必须保留的规则</h4>
                <ul className="check-list">
                  <li>
                    <span>
                      <b>页面标题选择器</b>
                      <small>
                        滚动时的标题显示依赖 <code>.page &gt; .heading h2</code>。
                      </small>
                    </span>
                  </li>
                  <li>
                    <span>
                      <b>主题初始化不闪烁</b>
                      <small>在 React 挂载前调用 initializeAppearance。</small>
                    </span>
                  </li>
                  <li>
                    <span>
                      <b>导航只有一个来源</b>
                      <small>侧边栏、路由标题和 app bar 都从 NAV_ITEMS 读取。</small>
                    </span>
                  </li>
                </ul>
                <Notice tone="info">
                  详细步骤见 docs/adoption.md，业务查询保留在页面或 feature 中，不写入 shell 或 components。
                </Notice>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </Page>
  );
}
