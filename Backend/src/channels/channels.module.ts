import { Module } from '@nestjs/common';
import { ChannelsService } from './channels.service';
import { ChannelsController, MessageController } from './channels.controller';
import { ServerChannelsController } from './channels.controller';

@Module({
  controllers: [ChannelsController, ServerChannelsController, MessageController],
  providers: [ChannelsService],
})
export class ChannelsModule {}
