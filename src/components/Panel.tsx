import type { ReactNode } from "react";

/**
 * 页面级卡片。外层必须是 mdui-card，样式通过 [classname~="panel"] 命中，
 * 因为 React 18 会把自定义元素上的 className 写成 classname 属性。
 */
export function Panel({
  title,
  children,
  action,
}: {
  title: ReactNode;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <mdui-card variant="outlined" className="panel">
      <div className="panel-head">
        <h3>{title}</h3>
        {action ? <div className="panel-head-actions">{action}</div> : null}
      </div>
      {children}
    </mdui-card>
  );
}
