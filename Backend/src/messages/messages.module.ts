import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MessagesService } from './messages.service';
import {
  MessagesController,
  ChannelMessagesController,
} from './messages.controller';
import { Message, MessageSchema } from './messages.schema';
import { Channel, ChannelSchema } from '../channels/channels.schema';
import { Server, ServerSchema } from '../server/server.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Message.name, schema: MessageSchema },
      { name: Channel.name, schema: ChannelSchema }, // Nécessaire pour vérifier le channel
      { name: Server.name, schema: ServerSchema }, // Nécessaire pour vérifier les permissions
    ]),
  ],
  controllers: [
    ChannelMessagesController, // Routes /channels/{channelId}/messages
    MessagesController, // Routes /messages/{id}
    ServerMessagesController, // Routes bonus /servers/{serverId}/messages
  ],
  providers: [MessagesService],
  exports: [MessagesService], // Permet d'utiliser MessagesService dans d'autres modules
})
export class MessagesModule {}
