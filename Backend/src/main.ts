import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { toNodeHandler } from 'better-auth/node';
import { createAuth } from './auth/auth.factory';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false, // pas deux lecteurs, seulement better auth
  });
  const auth = await createAuth(); // instance bette auth

  app.use('/api/auth/*', toNodeHandler(auth)); // routes better auth

  app.useGlobalPipes(new ValidationPipe()); // sécurité pour les dto, valide ou pas les données

  app.enableCors({
    // permet les requetes entre front et back
    origin: 'http://localhost:5173', // route autorisée (front)
    credentials: true, // envoie les cookies
  });

  await app.listen(3000);
}
bootstrap();
