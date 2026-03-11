import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Client } from 'node_modules/socket.io/dist/client';
import { connected } from 'process';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: 'http://localhost:5173',
    withCredentials: true,
  },
})
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  // Diffusion de message au websocket de message_serveur sur le channelID specifique
  @SubscribeMessage('message_serveur')
  handleMessage(
    @MessageBody() data: { channelId: string; text: string; userName: string },
    @ConnectedSocket() client: Socket,
  ) {
    const messageToBroadcast = {
      ...data,
      senderId: client.id,
      timestamp: new Date(),
    };

    this.server.to(data.channelId).emit('message_serveur', messageToBroadcast);
    console.log(`Message émis dans la room ${data.channelId}`);
  }

  // gestion brodcast de qui est en train de taper dans la room channelId
  @SubscribeMessage('user_typing')
  handleTyping(
    @MessageBody()
    data: { channelId: string; userName: string; isTyping: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    // on envoie que au autre pas sa soit meme ( voir pour mettre les chanel en dynamque ou dans le context)
    this.server.to(data.channelId).emit('user_typing_server', data);
    console.log(
      `${data.userName} ecrit :  ${data.isTyping} dans le channelId : ${data.channelId}`,
    );
  }

  @SubscribeMessage('update_user_status')
  handleStatusUpdate(
    @MessageBody() data: { status: string; userId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const status = {
      status: data.status,
      userId: data.userId,
    };

    // envoie du status à tous les autres
    this.server.emit('user_status_updated', status);

    console.log(
      `Statut mis à jour pour ${data.userId} : ${data.status} dans chat.gateways`,
    );
  }
  // diffusion generale de qui est connecté dans quel serveur
  @SubscribeMessage('idServerUser')
  handleServerUpdate(
    @MessageBody() data: { idServer: string },
    @ConnectedSocket() client: Socket,
  ) {
    const roomId = data.idServer;

    const status = {
      SocketID: client.id,
      idServer: data.idServer,
    };

    // envoie a tous les client que user X est sur le server X
    client.broadcast.emit('idServerlUser', status);

    console.log(
      `Le ${client.id} : est connecté sur le Serveur ${data.idServer} dans chat.gateways`,
    );
  }

  @SubscribeMessage('idChannelUser')
  handleChannelUpdate(
    @MessageBody() data: { idChannel: string; idServer: string },
    @ConnectedSocket() client: Socket,
  ) {
    // on vire le user de tous les room sauf la sienne. un petit nettoyage ça fait toujours du bien.
    const currentRooms = Array.from(client.rooms);
    currentRooms.forEach((room) => {
      if (room !== client.id) client.leave(room);
    });

    // pour la gestion du ban vu que c'est dans utimestamp: new Date(),n serveur il faut aussi etre dans un serveur room donc
    // le clien doit etre dans un room channel et dans une roomm server
    // on fait rejoidnre le  user dans le idchannel selectionnel

    if (data.idChannel) {
      client.join(data.idChannel);
    }
    if (data.idServer) {
      client.join(data.idServer);
    }

    const status = {
      socketId: client.id,
      status: data.idChannel,
    };

    // envoie a tous les cliens de la room que user X est sur le channel X

    // client.broadcast.emit('idChannelUser', status);

    client.to(data.idChannel).emit('idChannelUser', status);

    console.log(
      `Le ${client.id} : est connecté sur le channel/room ${data.idChannel} [chat.gateways]`,
    );
  }
  // // diffusion de l'info aux membre du server qu'il a été banni
  // @SubscribeMessage('banMember')
  // handleBanServer(
  //   @MessageBody() data: { nameUser: string; idServer: string },
  //   @ConnectedSocket() client: Socket,
  // ) {
  //   client.to(data.idServer).emit('banMember', data.nameUser);
  //   // dans le JSX ajouter un petit commentaire pour dire que l utilisateur x à été bannie

  //   console.log(`L'utilisateur ${data.nameUser} à été banni, paix à son ame`);
  // }
}
