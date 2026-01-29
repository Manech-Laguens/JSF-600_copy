import { SubscribeMessage, WebSocketGateway, WebSocketServer, ConnectedSocket, MessageBody } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
cors: {
    origin: 'http://localhost:5173'
  },
})

export class ChatGateway {

  @WebSocketServer()
  server: Server;

  @SubscribeMessage('message')
  handleMessage(client: any, payload: any): string {
    return 'Hello world!';
  }

  @SubscribeMessage("user_typing")
  handleTyping(
    @MessageBody() data: { userName: string, isTyping: boolean },
    @ConnectedSocket() client: Socket
  ) {
    // on envoie que au autre pas sa soit meme ( voir pour mettre les chanel en dynamque ou dans le context)
    client.broadcast.emit('user_typing_server', data);
    console.log(`${data.userName} est en train d'ecrire :  ${data.isTyping}`);
  }


}
