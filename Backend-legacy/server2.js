// server.js
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { error } from 'console';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "http://localhost:5173" } // 
});

app.use(cors());
app.use(express.json());


// ################################## Login et inscription 

app.post("api/register", (req, res) => {
    const {email , pseudo , nom , birthday, password} = req.body;

    res.status(201).json({
        message: " recepetion de post register OK"
    })

})



//################################""



// post message 
// on recupere le post , on decompose avec l'auteur et le text puis on ajoute la date de recepetion 
// On try un envoi en web soket du message 
app.post("/api/messages", (req, res) => {
  const { auteur, texte , canal } = req.body;
  const nouveauMsg = {
    auteur,
    texte,
    canal,
    timestamp: new Date().toLocaleTimeString('fr-FR')
  };

  
  // Mise à jour du websocket avec envoie des infos
 
  try {
      io.emit("message_utilisateur", nouveauMsg);
      console.log(`Message reçu via POST, envoyé via WebSocket de puis le canal ${canal}`);
      
      //res.status(201).json({ statut: "envoyé avec succes" });
  }catch(err){
    console.log( `message d'erreur pour le websokect ${err}`)
  }
});

// websocket
io.on("connection", (socket) => {
  console.log("Un utilisateur est connecté au flux chat");
});

httpServer.listen(3000, () => console.log("Serveur en ecoute sur le port 3000"));