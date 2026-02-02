import { betterAuth } from 'better-auth';
import { MongoClient } from 'mongodb';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';

export async function createAuth() {
  return betterAuth({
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

  // Faire un error handler au cas ou la db est down mais
  // overkill en mon humble opinion
}
