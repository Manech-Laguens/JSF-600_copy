import { Module } from '@nestjs/common';
import { ServerService } from './server.service';
import { ServerController } from './server.controller';
import { ServerGateway } from './server.gateway';

@Module({
  controllers: [ServerController],
  providers: [ServerService, ServerGateway],
})
export class ServerModule {}
