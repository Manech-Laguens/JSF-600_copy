import { betterAuth } from 'better-auth';
import { MongoClient } from 'mongodb';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
const client = new MongoClient(
  'mongodb+srv://admin:wcvcFJ4xBt6pRGIB@cluster0.feu1bd0.mongodb.net/discordeux?appName=Cluster0',
);
const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  //...
});
