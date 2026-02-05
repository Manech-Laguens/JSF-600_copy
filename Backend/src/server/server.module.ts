import { Module } from '@nestjs/common';
import { ServerService } from './server.service';
import { ServerController } from './server.controller';
import { ServerGateway } from './server.gateway';
import { Server, ServerSchema } from './server.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/auth/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Server.name, schema: ServerSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [ServerController],
  providers: [ServerService, ServerGateway],
  exports: [ServerService], // Permet d'utiliser ServerService dans d'autres modules
})
export class ServerModule {}
