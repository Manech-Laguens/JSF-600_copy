import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Charger les variables depuis config.env
dotenv.config({path: './config_db.env'});

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB connecté: ${conn.connection.host}`);
    console.log(`📦 Base de données: ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ ${error.message}`);
    process.exit(1);
  }
};

// Fonctions de connection
mongoose.connection.on('connected', () => {
  console.log('🔗 Mongoose connecté à MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Erreur Mongoose:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️  Mongoose déconnecté de MongoDB');
});

// Fermeture propre
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('👋 Connexion MongoDB fermée suite à l\'arrêt de l\'application');
  process.exit(0);
});

export default connectDB;