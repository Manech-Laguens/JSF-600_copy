import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { toNodeHandler } from 'better-auth/node';
import { createAuth } from './auth/auth.factory';
import * as bodyParser from 'body-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false, // pas deux lecteurs, seulement better auth
  });
  const auth = await createAuth(); // instance better auth

  // Appliquer bodyParser pour toutes les routes sauf /api/auth
  app.use((req, res, next) => {
    if (req.url.startsWith('/api/auth')) {
      return next(); // Better Auth gère son propre parsing
    }
    bodyParser.json()(req, res, next);
  });

  app.use((req, res, next) => {
    if (req.url.startsWith('/api/auth')) {
      return next();
    }
    bodyParser.urlencoded({ extended: true })(req, res, next);
  });

  // Better Auth handler uniquement pour /api/auth
  app.use('/api/auth', toNodeHandler(auth));

  app.useGlobalPipes(new ValidationPipe()); // sécurité pour les dto, valide ou pas les données

  app.enableCors({
    // permet les requetes entre front et back
    origin: 'http://localhost:5173', // route autorisée (front)
    credentials: true, // envoie les cookies
  });

  await app.listen(3000);
}
bootstrap();
