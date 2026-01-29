import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from '../jwt.strategy';

@Module({
  imports: [
    // Active l'authentification Passport pour utiliser les strategies (JWT, etc.)
    PassportModule,
    // Configure JWT: secret depuis .env, tokens expirent en 24h
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'fallback_secret_key',
        signOptions: { expiresIn: '24h' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  // JwtStrategy gère la validation des tokens JWT entrants
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}
