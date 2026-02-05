import { Module } from '@nestjs/common';
import { ChannelsService } from './channels.service';
import { ChannelsController, MessageController } from './channels.controller';
import { ServerChannelsController } from './channels.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Channel, ChannelSchema } from './channels.schema';
import { Server, ServerSchema } from 'src/server/server.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Channel.name, schema: ChannelSchema },
      { name: Server.name, schema: ServerSchema },
    ]),
  ],
  controllers: [
    ChannelsController,
    ServerChannelsController,
    MessageController,
  ],
  providers: [ChannelsService],
  exports: [ChannelsService], //à voir l'utilité
})
export class ChannelsModule {}
