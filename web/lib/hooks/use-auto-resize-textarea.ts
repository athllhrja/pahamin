"use client";

import { useEffect, type RefObject } from "react";

export function useAutoResizeTextarea(
  textareaRef: RefObject<HTMLTextAreaElement | null>,
  value: string,
  resetDependency: unknown
): void {
  useEffect(() => {
    const element = textareaRef.current;
    if (
      !element ||
      typeof CSS === "undefined" ||
      typeof CSS.supports !== "function" ||
      CSS.supports("field-sizing", "content")
    ) {
      return;
    }
    const maxHeight =
      Number.parseFloat(getComputedStyle(element).maxHeight) || 144;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, maxHeight)}px`;
  }, [textareaRef, value, resetDependency]);
}
