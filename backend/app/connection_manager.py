from starlette.websockets import WebSocketDisconnect, WebSocketState


class ConnectionManager:

    def __init__(self):
        self.active_connections = {}

    async def connection(self, auction_id, user_id, websocket):

        if auction_id not in self.active_connections:
            self.active_connections[auction_id] = {}

        connections = self.active_connections[auction_id]

        stale_users = [
            existing_user_id
            for existing_user_id, existing_socket in connections.items()
            if existing_socket.client_state != WebSocketState.CONNECTED
        ]

        for stale_user_id in stale_users:
            del connections[stale_user_id]

        if user_id in connections:
            return None

        if len(connections) >= 2:
            return None

        connections[user_id] = websocket

        return len(connections)

    def disconnect(self, auction_id, user_id):

        if auction_id in self.active_connections:

            if user_id in self.active_connections[auction_id]:
                del self.active_connections[auction_id][user_id]

            if not self.active_connections[auction_id]:
                del self.active_connections[auction_id]

    async def broadcast(self, auction_id, message):

        if auction_id in self.active_connections:

            disconnected_users = []

            for user_id, websocket in self.active_connections[auction_id].items():

                try:
                    await websocket.send_json(message)

                except (WebSocketDisconnect, RuntimeError, OSError):
                    disconnected_users.append(user_id)

            for user_id in disconnected_users:
                self.disconnect(auction_id, user_id)


manager = ConnectionManager()
