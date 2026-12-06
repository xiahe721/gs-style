import type { ReactNode } from "react";

export type NoticeTone = "info" | "success" | "warning" | "error";

/**
 * 行内提示。颜色由 tone 决定，调用方不传入颜色值。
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
