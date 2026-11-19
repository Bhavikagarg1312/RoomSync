import { getConversationWebSocketUrl } from '@/lib/ws';

/**
 * Open a WebSocket connection for a conversation, automatically sending the JWT token as the first message.
 * Returns the opened WebSocket instance.
 */
export const openAuthWebSocket = (conversationId: string): WebSocket => {
  const token = localStorage.getItem('roomsync_token');
  const url = getConversationWebSocketUrl(conversationId);
  const ws = new WebSocket(url);
  ws.onopen = () => {
    if (token) {
      ws.send(JSON.stringify({ token, content: '' })); // initial auth payload (empty content)
    }
  };
  ws.onclose = (e) => {
    console.warn('WebSocket closed', e);
  };
  ws.onerror = (e) => {
    console.error('WebSocket error', e);
  };
  return ws;
};
