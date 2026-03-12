import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
// import { Message } from 'src/messages/messages.schema'; // Vérifie que ce chemin est correct

export enum BanType {
  KICK = 'KICK',
  TEMP_BAN = 'TEMP_BAN',
  PERMA_BAN = 'PERMA_BAN',
}

@Injectable()
export class SocketNews {
  emitBan(
    server: Server,
    serverId: string,
    userId: string,
    userName: string,
    type: BanType,
    duration?: number,
  ) {
    if (!server) {
      console.error("Le serveur Socket.io n'est pas initialisé !");
      return;
    }

    server.to(serverId).emit('banMember', {
      userId,
      userName,
      typeban: type,
      duration: duration || null,
    });

    if (type === BanType.PERMA_BAN) {
      return {
        message: `Le user ${userName} a été banni définitivement.`,
      };
    } else if (type === BanType.TEMP_BAN) {
      return {
        message: `Le user ${userName} a été banni pour une durée de ${duration} minutes.`,
      };
    }
  }

  emitKick(
    server: Server,
    serverId: string,
    userId: string,
    userName: string,
    typeban: string,
  ) {
    if (!server) {
      console.error(
        "Le serveur Socket.io n'est pas initialisé depuis son utilisation",
      );
      return;
    }

    server.to(serverId).emit('banMember', {
      userId,
      userName,
      typeban: BanType.KICK,
    });

    return {
      message: `L'utilisateur ${userId} a été banni avec succès par le maître de ces lieux.`,
    };
  }
}
