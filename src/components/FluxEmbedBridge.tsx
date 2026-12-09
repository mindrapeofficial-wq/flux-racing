"use client";

import { useEffect } from "react";

/** Framed by FLUX (`?embed=flux`): the game is FLUX Racing inside the FLUX chat */
export function inFluxEmbed(): boolean {
  if (typeof window === "undefined" || window.parent === window) return false;
  return new URLSearchParams(window.location.search).get("embed") === "flux";
}

/** The room a status names while it is open or opening (host or guest); null otherwise */
function openRoom(status: unknown): string | null {
  if (!status || typeof status !== "object") return null;
  const { mode, roomCode, state } = status as { mode?: string; roomCode?: string; state?: string };
  if ((mode !== "room_host" && mode !== "room_guest") || state === "error" || state === "idle") return null;
  const code = typeof roomCode === "string" ? roomCode.replace(/^(RWA|LC)-/i, "").toUpperCase() : "";
  return /^[A-Z0-9]{3,6}$/.test(code) ? code : null;
}

/**
 * Inside FLUX, the game holds keyboard focus, so it passes Shift+Tab up to FLUX, which opens its voice overlay.
 * It also tells FLUX which online room the player is in (only the code), so FLUX can show "Playing FLUX Racing"
 * on the player with a Join button that opens the game on that room.
 */
export function FluxEmbedBridge(): null {
  useEffect(() => {
    if (!inFluxEmbed()) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !event.shiftKey) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      window.parent.postMessage({ type: "flux:overlay:toggle" }, "*");
    };
    let last: string | null | undefined;
    const onStatus = (event: Event) => {
      const room = openRoom((event as CustomEvent).detail);
      if (room === last) return;
      last = room;
      window.parent.postMessage({ type: "flux:racing:room", room }, "*");
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("lc:p2p-status", onStatus);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("lc:p2p-status", onStatus);
    };
  }, []);
  return null;
}
