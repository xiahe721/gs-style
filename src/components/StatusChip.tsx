export type StatusTone = "neutral" | "info" | "success" | "warning" | "danger";

/**
 * 状态始终带文字，不能只用颜色表达。圆点只用于强化，不作为唯一的语义信息。
 *
 * 颜色对应关系：
 * - neutral → surface-container-high / on-surface-variant
 * - info    → primary-container / on-primary-container
 * - success → secondary-container / on-secondary-container
 * - warning → tertiary-container / on-tertiary-container
 * - danger  → error-container / on-error-container
 */
export function StatusChip({
  tone = "neutral",
  children,
}: {
  tone?: StatusTone;
  children: string;
}) {
  return (
    <span className={`status ${tone}`}>
      <span className="status-dot" aria-hidden="true" />
      {children}
    </span>
  );
}
