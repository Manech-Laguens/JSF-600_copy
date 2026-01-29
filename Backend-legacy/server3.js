import express from 'express';
import cors from 'cors';
import connectDB from './config_database.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connexion à MongoDB
connectDB();

// Route de test
app.get('/api/test', (req, res) => {
  res.json({ 
    message: '🎉 Serveur fonctionne !',
    database: 'MongoDB connecté'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
});