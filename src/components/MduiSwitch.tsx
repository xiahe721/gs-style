import { createElement, useEffect, useRef } from "react";
import type { ReactNode } from "react";

/** 与 MduiSelect 同理：转发 checked 属性和 change 事件。 */
export function MduiSwitch({
  checked,
  onCheckedChange,
  children,
  ...rest
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children?: ReactNode;
  [key: string]: unknown;
}) {
  const ref = useRef<HTMLElement & { checked?: boolean }>(null);
  useEffect(() => {
    const element = ref.current;
    if (element && element.checked !== checked) element.checked = checked;
  }, [checked]);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const handler = () => onCheckedChange(Boolean(element.checked));
    element.addEventListener("change", handler);
    return () => element.removeEventListener("change", handler);
  }, [onCheckedChange]);
  return createElement("mdui-switch", { ...rest, ref, checked }, children);
}
