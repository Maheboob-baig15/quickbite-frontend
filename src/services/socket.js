import { Client } from "@stomp/stompjs";

export function getWebSocketUrl() {
  if (
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
  ) {
    return "ws://localhost:8080/ws";
  }
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/ws`;
}

export function createOrderSocket({ userId, isAdminOrPartner, onEvent }) {
  const client = new Client({
    brokerURL: getWebSocketUrl(),
    reconnectDelay: 5000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    onConnect: () => {
      if (userId) {
        client.subscribe(`/topic/orders/user/${userId}`, (frame) => {
          try {
            const data = JSON.parse(frame.body);
            onEvent({ ...data, channel: "user" });
          } catch (err) {
            console.error("Failed to parse user order event:", err);
          }
        });
      }

      if (isAdminOrPartner) {
        client.subscribe("/topic/orders/admin", (frame) => {
          try {
            const data = JSON.parse(frame.body);
            onEvent({ ...data, channel: "admin" });
          } catch (err) {
            console.error("Failed to parse admin order event:", err);
          }
        });
      }
    },
    onStompError: (frame) => {
      console.error("STOMP broker error:", frame.headers["message"]);
    },
  });

  client.activate();
  return client;
}