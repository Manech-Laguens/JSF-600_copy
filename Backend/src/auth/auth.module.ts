import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User, UserSchema } from './user.schema';
import { createAuth } from './auth.factory';

@Global() // Rend le module disponible partout
@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    {
      provide: 'BETTER_AUTH',
      useFactory: async () => {
        return await createAuth();
      },
    },
  ],
  exports: [AuthService, 'BETTER_AUTH'],
})
export class AuthModule {}
