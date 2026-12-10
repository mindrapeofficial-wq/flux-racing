/**
 * FLUX Racing's online side: only the room server (room codes paired here, and relay servers through Cloudflare TURN
 * when its key is set), on its own Worker, as the site itself is a static Cloudflare Pages project
 * (racing.fluxplayable.com). The game reaches it with NEXT_PUBLIC_ONLINE_API set to this Worker's /api.
 */
import { handleApi } from "./api/index";
import type { Env } from "./api/types";

export { RoomServer } from "./api/room";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) return handleApi(request, env, url);
    return new Response("FLUX Racing online API", { status: 404, headers: { "Content-Type": "text/plain" } });
  },
};
