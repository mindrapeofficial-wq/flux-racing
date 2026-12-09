"use client";

import { useEffect } from "react";

/**
 * Inside FLUX (framed with ?embed=flux), the game holds keyboard focus, so it passes Shift+Tab up to FLUX,
 * which opens its voice overlay. The message carries nothing else.
 */
export function FluxEmbedBridge(): null {
  useEffect(() => {
    if (window.parent === window || new URLSearchParams(location.search).get("embed") !== "flux") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !event.shiftKey) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      window.parent.postMessage({ type: "flux:overlay:toggle" }, "*");
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);
  return null;
}
