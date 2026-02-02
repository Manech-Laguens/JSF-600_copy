import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [AuthModule],
}) // vide car plus de JWT mais ?
export class AppModule {}
