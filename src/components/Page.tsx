import type { ReactNode } from "react";
import { itemForPage } from "../app/navigation";
import type { PageId } from "../app/navigation";

/**
 * 页面骨架：一个 .page > .heading h2 加上卡片区域。
 *
 * 标题来自 navigation.ts，保证侧边栏、页头和滚动后的 app bar
 * 三处始终显示同一份文案。壳层的标题收起逻辑依赖
 * `.page > .heading h2` 这个选择器，页头由 Page 统一生成，页面中不另行编写。
 */
export function Page({
  page,
  description,
  actions,
  children,
}: {
  page: PageId;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const item = itemForPage(page);
  return (
    <section className="page">
      <div className="heading">
        <div>
          <h2>{item.title}</h2>
          {description ? <p>{description}</p> : null}
        </div>
        {actions ? <div className="heading-actions">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}
