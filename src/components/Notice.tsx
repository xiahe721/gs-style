import type { ReactNode } from "react";

export type NoticeTone = "info" | "success" | "warning" | "error";

/**
 * 行内提示。tone 只改变语义色，不允许调用方传入任意颜色。
 */
export function Notice({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: NoticeTone;
}) {
  return <div className={`notice ${tone}`}>{children}</div>;
}
