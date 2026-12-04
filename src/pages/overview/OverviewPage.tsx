import { createElement } from "react";
import { Database, Gauge, SlidersHorizontal } from "lucide-react";
import { Page } from "../../components/Page";
import { Panel } from "../../components/Panel";
import { Stat } from "../../components/Stat";
import { StatusChip } from "../../components/StatusChip";
import { Notice } from "../../components/Notice";

export function OverviewPage({
  onOpenComponents,
}: {
  onOpenComponents: () => void;
}) {
  return (
    <Page
      page="overview"
      description="一套只包含应用外壳、页头与卡片的空白模板。它把 GearSense 的布局、主题与响应式行为抽出来，供新项目直接复制、旧项目逐页适配。"
      actions={
        <mdui-button variant="filled" onClick={onOpenComponents}>
          {createElement("mdui-icon-widgets", { slot: "icon" })}
          浏览组件
        </mdui-button>
      }
    >
      <div className="stats">
        <Stat label="页面模块" value="3" hint="概览 / 组件 / 设置" />
        <Stat label="共享组件" value="10" hint="全部通过 MDUI token 取色" />
        <Stat label="文档" value="7" hint="含样式、令牌与迁移指南" />
        <Stat label="主题预设" value="5" hint="浅色 / 深色 / 跟随系统" />
      </div>

      <div className="grid">
        <Panel title="最近活动">
          <div className="list">
            <div className="row">
              <div>
                <b>新组件接入检查</b>
                <small>组件库 · 12 分钟前</small>
              </div>
              <StatusChip tone="success">已完成</StatusChip>
            </div>
            <div className="row">
              <div>
                <b>移动端抽屉回归</b>
                <small>响应式 · 36 分钟前</small>
              </div>
              <StatusChip tone="info">进行中</StatusChip>
            </div>
            <div className="row">
              <div>
                <b>深色模式对比度审查</b>
                <small>设计令牌 · 2 小时前</small>
              </div>
              <StatusChip tone="warning">待确认</StatusChip>
            </div>
            <div className="row">
              <div>
                <b>旧页面颜色清理</b>
                <small>迁移 · 昨天</small>
              </div>
              <StatusChip tone="neutral">已归档</StatusChip>
            </div>
          </div>
        </Panel>

        <Panel title="快速开始">
          <ol className="step-list">
            <li className="step-item">
              <span className="step-index">1</span>
              <div>
                <b>替换品牌信息</b>
                <p>改 src/app/brand.ts，再按需调整字体栈与 favicon。</p>
              </div>
            </li>
            <li className="step-item">
              <span className="step-index">2</span>
              <div>
                <b>登记导航与页面</b>
                <p>导航表是路由、侧边栏和 app bar 标题的唯一来源。</p>
              </div>
            </li>
            <li className="step-item">
              <span className="step-index">3</span>
              <div>
                <b>只在页面里写内容</b>
                <p>页面使用 Page + Panel，不重复实现外壳和页头。</p>
              </div>
            </li>
          </ol>
          <Notice>
            新项目从空卡片开始；迁移旧项目时，先接外壳、再逐页替换内容，
            不要一次重写全部样式。
          </Notice>
        </Panel>

        <Panel title="样式约束">
          <ul className="check-list">
            <li>
              <Database size={17} aria-hidden="true" />
              <span>
                <b>唯一取色来源</b>
                <small>颜色、形状、层级、动效都引用 MDUI design token。</small>
              </span>
            </li>
            <li>
              <SlidersHorizontal size={17} aria-hidden="true" />
              <span>
                <b>两种断点</b>
                <small>960px 切换移动外壳，600px 收紧页面边距与网格。</small>
              </span>
            </li>
            <li>
              <Gauge size={17} aria-hidden="true" />
              <span>
                <b>壳层与页面分离</b>
                <small>
                  抽屉、app bar、主题切换由 shell 负责，页面不感知。
                </small>
              </span>
            </li>
          </ul>
        </Panel>

        <Panel title="示例进度">
          <div className="progress-list">
            <div className="progress-row">
              <div className="progress-meta">
                <span>外壳抽取</span>
                <b>100%</b>
              </div>
              <div className="progress-track" aria-hidden="true">
                <i className="progress-fill" style={{ width: "100%" }} />
              </div>
            </div>
            <div className="progress-row">
              <div className="progress-meta">
                <span>令牌收敛</span>
                <b>82%</b>
              </div>
              <div className="progress-track" aria-hidden="true">
                <i className="progress-fill" style={{ width: "82%" }} />
              </div>
            </div>
            <div className="progress-row">
              <div className="progress-meta">
                <span>旧页面迁移</span>
                <b>45%</b>
              </div>
              <div className="progress-track" aria-hidden="true">
                <i className="progress-fill" style={{ width: "45%" }} />
              </div>
            </div>
          </div>
          <div className="panel-footnote">
            <span>进度条只使用语义 token，不写死颜色。</span>
            <mdui-button variant="text" onClick={onOpenComponents}>
              查看令牌示例
              {createElement("mdui-icon-arrow-forward", { slot: "end-icon" })}
            </mdui-button>
          </div>
        </Panel>
      </div>
    </Page>
  );
}
