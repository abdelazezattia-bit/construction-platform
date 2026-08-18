import {
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  MessageBody,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class NotificationsGateway
  implements
    OnGatewayConnection,
    OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    console.log(
      `Client connected: ${client.id}`,
    );
  }

  handleDisconnect(client: Socket) {
    console.log(
      `Client disconnected: ${client.id}`,
    );
  }

  @SubscribeMessage('join')
  handleJoinRoom(
    @MessageBody() userId: string,

    @ConnectedSocket() client: Socket,
  ) {
    client.join(userId);

    console.log(
      `Client ${client.id} joined room ${userId}`,
    );

    return {
      joined: userId,
    };
  }

  sendNotification(
    userId: string,
    notification: any,
  ) {
    this.server
      .to(userId)
      .emit('notification', notification);
  }
}