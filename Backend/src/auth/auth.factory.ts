import { betterAuth } from 'better-auth';
import { MongoClient } from 'mongodb';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';

const client = new MongoClient(
  process.env.MONGODB_URI || // jsp pq l'affichage est comme ca
    'mongodb+srv://admin:wcvcFJ4xBt6pRGIB@cluster0.feu1bd0.mongodb.net/discordeux?appName=Cluster0',
);

export async function createAuth() {
  await client.connect();

  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    clientURL: process.env.CLIENT_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: mongodbAdapter(client.db()),

    // auth par email + password
    emailAndPassword: {
      enabled: true,
    },

    // cookies de session
    session: {
      cookieName: 'cookie-session',
      expiresIn: 604800, // 7 jours en secondes
    },
  });

  // Faire un error handler au cas ou la db est down mais
  // overkill en mon humble opinion
}
