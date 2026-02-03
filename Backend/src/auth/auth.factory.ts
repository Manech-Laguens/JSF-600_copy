import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { MongoClient } from 'mongodb';

export async function createAuth() {
  const client = new MongoClient(process.env.MONGODB_URI || '');
  await client.connect();
  const db = client.db();

  const auth = betterAuth({
    database: mongodbAdapter(db, { client }),
    baseURL: process.env.BETTER_AUTH_URL,
    clientURL: process.env.CLIENT_URL,
    secret: process.env.BETTER_AUTH_SECRET,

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

  return auth;
}
