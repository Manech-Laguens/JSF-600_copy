import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User, UserSchema } from './user.schema';
import { getController } from './auth.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    JwtModule.register({
      secret: 'ceciestlesecret',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [AuthController, getController],
  providers: [AuthService],
  exports: [AuthService], // reste de betterauth?
})
export class AuthModule {}
