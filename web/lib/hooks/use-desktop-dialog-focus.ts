"use client";

import { useEffect, type RefObject } from "react";

export function useDesktopDialogFocus(
  isOpen: boolean,
  inputRef: RefObject<HTMLElement | null>
): void {
  useEffect(() => {
    if (!isOpen || typeof window === "undefined") {
      return;
    }

    const hasFinePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: fine)").matches;

    if (!hasFinePointer) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => cancelAnimationFrame(frame);
  }, [isOpen, inputRef]);
}
