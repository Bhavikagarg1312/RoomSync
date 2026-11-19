/**
 * Helper to build the WebSocket URL for the chat connection.
 * Uses NEXT_PUBLIC_WS_URL when set. In production (when NODE_ENV !== "development")
 * the URL must start with wss://; otherwise we fall back to ws://.
 * Development fallback uses localhost.
 */
export const getWebSocketUrl = (): string => {
  const envUrl = process.env.NEXT_PUBLIC_WS_URL;
  if (envUrl) {
    // Ensure proper protocol for production HTTPS deployments
    if (process.env.NODE_ENV !== "development") {
      return envUrl.replace(/^http/, "wss");
    }
    return envUrl.replace(/^http/, "ws");
  }
  // Fallback (development or default)
  return "ws://localhost:8000";
};

/**
 * Build full WebSocket URL for a given conversation ID.
 */
export const getConversationWebSocketUrl = (conversationId: string): string => {
  const base = getWebSocketUrl();
  // Ensure no trailing slash before appending path
  const trimmed = base.replace(/\/*$/g, "");
  return `${trimmed}/api/v1/ws/${conversationId}`;
};