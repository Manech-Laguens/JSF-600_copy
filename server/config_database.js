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

export default connectDB;