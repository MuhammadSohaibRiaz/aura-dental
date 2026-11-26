/**
 * supabase-js builds a Realtime client eagerly and needs a WebSocket
 * implementation. Node 22+ has one built in; on Node 20 (local dev) we pass a
 * stand-in, because this project never uses Realtime on the server.
 */
class RealtimeUnavailable {
  constructor() {
    throw new Error("Supabase Realtime is not used on the server in this project.");
  }
}

export const realtimeOptions =
  typeof globalThis.WebSocket === "undefined"
    ? { transport: RealtimeUnavailable as unknown as typeof WebSocket }
    : {};
