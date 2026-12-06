import { createElement, useState } from "react";
import { Check } from "lucide-react";
import { BRAND } from "../../app/brand";
import { EmptyState } from "../../components/EmptyState";
import { MduiSelect } from "../../components/MduiSelect";
import { MduiSwitch } from "../../components/MduiSwitch";
import { Notice } from "../../components/Notice";
import { Page } from "../../components/Page";
import { Panel } from "../../components/Panel";
import { StatusChip } from "../../components/StatusChip";

export function ComponentsPage() {
  const [density, setDensity] = useState("comfortable");
  const [notify, setNotify] = useState(true);

  return (
    <Page
      page="components"
      description="这些卡片展示样式和结构，不包含业务功能。可以复制其中的结构、密度和状态表达，再替换为真实数据。所有颜色都来自 MDUI design token。"
      actions={
        <mdui-button
          variant="outlined"
          onClick={() =>
            window.open(BRAND.docsUrl, "_blank", "noopener,noreferrer")
          }
        >
          {createElement("mdui-icon-open-in-new", { slot: "icon" })}
          MDUI 文档
        </mdui-button>
      }
    >
      <div className="grid">
        <Panel title="按钮层级">
          <div className="button-row">
            <mdui-button variant="filled">主要操作</mdui-button>
            <mdui-button variant="tonal">次要操作</mdui-button>
            <mdui-button variant="outlined">描边按钮</mdui-button>
            <mdui-button variant="text">文本按钮</mdui-button>
          </div>
          <div className="button-row">
            <mdui-button variant="filled" disabled>
              禁用状态
            </mdui-button>
            <mdui-button variant="outlined">
              {createElement("mdui-icon-add", { slot: "icon" })}
              新建
            </mdui-button>
            <mdui-button-icon aria-label="刷新" title="刷新">
              {createElement("mdui-icon-refresh")}
            </mdui-button-icon>
            <mdui-button-icon aria-label="筛选" title="筛选">
              {createElement("mdui-icon-filter-list")}
            </mdui-button-icon>
          </div>
          <p className="muted">
            一屏只保留一个 filled 主操作，其余操作按优先级使用 tonal、outlined
            或 text。
          </p>
        </Panel>

        <Panel title="状态标签">
          <div className="chip-row">
            <StatusChip tone="success">已完成</StatusChip>
            <StatusChip tone="info">进行中</StatusChip>
            <StatusChip tone="warning">待确认</StatusChip>
            <StatusChip tone="danger">失败</StatusChip>
            <StatusChip tone="neutral">草稿</StatusChip>
          </div>
          <div className="list spaced-top">
            <div className="row">
              <div>
                <b>数据同步</b>
                <small>队列里只有这一项</small>
              </div>
              <StatusChip tone="info">排队中</StatusChip>
            </div>
            <div className="row">
              <div>
                <b>指标计算</b>
                <small>预计 2 分钟后完成</small>
              </div>
              <StatusChip tone="warning">运行中</StatusChip>
            </div>
          </div>
          <p className="muted">
            状态始终带文字，颜色只用于强化。warning 使用 tertiary
            语义色，不使用自定义黄色。
          </p>
        </Panel>

        <Panel title="表单控件">
          <div className="form">
            <mdui-text-field
              label="项目名称"
              variant="outlined"
              placeholder="例如：GearSense 数据平台"
            />
            <MduiSelect
              label="信息密度"
              variant="outlined"
              value={density}
              onChange={(event) =>
                setDensity(String(event.target.value ?? "comfortable"))
              }
            >
              <mdui-menu-item value="comfortable">舒适</mdui-menu-item>
              <mdui-menu-item value="compact">紧凑</mdui-menu-item>
            </MduiSelect>
            <div className="setting-row">
              <div className="setting-copy">
                <b>完成后通知</b>
                <span>演示受控开关与自定义元素事件转发。</span>
              </div>
              <MduiSwitch
                checked={notify}
                onCheckedChange={setNotify}
                aria-label="完成后通知"
              />
            </div>
            <mdui-checkbox checked>在摘要中包含统计信息</mdui-checkbox>
          </div>
          <p className="muted">
            自定义元素内部事件不会自动变成 React 受控事件，select 和 switch 通过
            components/ 下的组件转发事件。
          </p>
        </Panel>

        <Panel title="语义色板">
          <div className="token-grid">
            <div className="token-swatch">
              <i className="swatch-primary" aria-hidden="true" />
              <b>primary</b>
              <small>主操作、选中态</small>
            </div>
            <div className="token-swatch">
              <i className="swatch-secondary" aria-hidden="true" />
              <b>secondary</b>
              <small>完成、次要强调</small>
            </div>
            <div className="token-swatch">
              <i className="swatch-tertiary" aria-hidden="true" />
              <b>tertiary</b>
              <small>信息、进行中</small>
            </div>
            <div className="token-swatch">
              <i className="swatch-error" aria-hidden="true" />
              <b>error</b>
              <small>失败、破坏性操作</small>
            </div>
            <div className="token-swatch">
              <i className="swatch-surface" aria-hidden="true" />
              <b>surface-container</b>
              <small>次级卡片与行内底色</small>
            </div>
            <div className="token-swatch">
              <i className="swatch-outline" aria-hidden="true" />
              <b>outline-variant</b>
              <small>分隔线与卡片描边</small>
            </div>
          </div>
          <p className="muted">
            这六个色块都引用 --mdui-color-*，切换主题或预设时无需修改样式。
          </p>
        </Panel>

        <Panel title="提示与反馈">
          <div className="notice-stack">
            <Notice tone="info">
              <b>信息：</b>主题切换只改变语义 token，组件样式不重新编译。
            </Notice>
            <Notice tone="success">
              <b>成功：</b>已保存到本地偏好。
            </Notice>
            <Notice tone="warning">
              <b>注意：</b>MDUI 没有独立的 warning token，warning 使用 tertiary
              表示。
            </Notice>
            <Notice tone="error">
              <b>错误：</b>请求失败时，错误信息应显示在触发它的控件附近。
            </Notice>
          </div>
          <div className="progress-list spaced-top">
            <div className="progress-row">
              <div className="progress-meta">
                <span>样式迁移</span>
                <b>64%</b>
              </div>
              <div className="progress-track" aria-hidden="true">
                <i className="progress-fill" style={{ width: "64%" }} />
              </div>
            </div>
            <div className="progress-row">
              <div className="progress-meta">
                <span>文档覆盖</span>
                <b>92%</b>
              </div>
              <div className="progress-track" aria-hidden="true">
                <i className="progress-fill" style={{ width: "92%" }} />
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="排版层级">
          <div className="type-list">
            <div className="type-row">
              <p className="type-display">页面大标题</p>
              <code>heading h2 · clamp(1.75–2.5rem)</code>
            </div>
            <div className="type-row">
              <p className="type-title">面板标题</p>
              <code>panel h3 · 1.125rem / 500</code>
            </div>
            <div className="type-row">
              <p className="type-body">
                正文使用无衬线字体，行高 1.6，一段话控制在 2–3 行。
              </p>
              <code>body · 0.95rem</code>
            </div>
            <div className="type-row">
              <p className="type-caption">辅助信息与元数据</p>
              <code>caption · 0.78rem / on-surface-variant</code>
            </div>
          </div>
        </Panel>

        <div className="span-full">
          <Panel title="数据表格">
            <div className="table-scroll">
              <table>
                <caption className="visually-hidden">组件清单</caption>
                <thead>
                  <tr>
                    <th scope="col">层</th>
                    <th scope="col">职责</th>
                    <th scope="col">允许的数据访问</th>
                    <th scope="col">状态</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>shell</td>
                    <td>抽屉、app bar、主题菜单、滚动时标题的显示</td>
                    <td>无业务请求</td>
                    <td>
                      <StatusChip tone="success">已就绪</StatusChip>
                    </td>
                  </tr>
                  <tr>
                    <td>pages</td>
                    <td>页头、查询、局部状态、卡片组合</td>
                    <td>页面自身的 query</td>
                    <td>
                      <StatusChip tone="info">可扩展</StatusChip>
                    </td>
                  </tr>
                  <tr>
                    <td>components</td>
                    <td>基础展示组件：Panel、Stat、Notice…</td>
                    <td>不请求数据、不读取 session</td>
                    <td>
                      <StatusChip tone="success">稳定</StatusChip>
                    </td>
                  </tr>
                  <tr>
                    <td>features</td>
                    <td>跨页面的独立功能（可选）</td>
                    <td>可以使用 API 客户端，不导入页面</td>
                    <td>
                      <StatusChip tone="neutral">按需</StatusChip>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="muted">
              窄屏保留最小列宽并横向滚动，不把表格压缩到每格只能显示一个字符。
            </p>
          </Panel>
        </div>

        <div className="span-full">
          <Panel title="空状态">
            <EmptyState
              title="还没有内容"
              description="空状态应说明为空的原因和下一步操作。模板不渲染假数据，也不隐藏空状态。"
            />
          </Panel>
        </div>
      </div>

      <div className="gallery-footnote">
        <Check size={16} aria-hidden="true" />
        <span>
          组件示例只展示样式和结构，交互逻辑和业务代码放在页面或 feature
          中，不写入 components/。
        </span>
      </div>
    </Page>
  );
}
