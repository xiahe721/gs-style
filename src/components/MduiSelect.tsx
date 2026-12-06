import { createElement, useEffect, useRef } from "react";
import type { ReactNode } from "react";

/**
 * React 18 不会把 MDUI 自定义元素内部的 change 事件当作受控事件转发，
 * 因此这里手动监听并同步 value 属性。应使用本组件，不直接使用 onChange。
 */
export function MduiSelect({
  value,
  onChange,
  children,
  ...rest
}: {
  value?: string | string[];
  onChange?: (event: { target: HTMLInputElement }) => void;
  children: ReactNode;
  [key: string]: unknown;
}) {
  const ref = useRef<HTMLElement & { value?: string | string[] }>(null);
  useEffect(() => {
    const element = ref.current;
    if (element && value !== undefined && element.value !== value) {
      element.value = value;
    }
  }, [value]);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const handler = () =>
      onChange?.({ target: element as unknown as HTMLInputElement });
    element.addEventListener("change", handler);
    return () => element.removeEventListener("change", handler);
  }, [onChange]);
  return createElement("mdui-select", { ...rest, ref, value }, children);
}
