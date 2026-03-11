import { Module } from '@nestjs/common';
import { ServerService } from './server.service';
import { ServerController } from './server.controller';
import { ServerGateway } from './server.gateway';
import { Server, ServerSchema } from './server.schema';
import { ChatGateway } from 'src/chat/chat.gateway';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/auth/user.schema';
import { Channel, ChannelSchema } from '../channels/channels.schema';
import { SocketNews } from 'src/websocket/websocket.context';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Server.name, schema: ServerSchema },
      { name: User.name, schema: UserSchema },
      { name: Channel.name, schema: ChannelSchema },
    ]),
  ],
  controllers: [ServerController],
  providers: [ServerService, ServerGateway, ChatGateway, SocketNews],
  exports: [ServerService], // Permet d'utiliser ServerService dans d'autres modules
})
export class ServerModule {}
