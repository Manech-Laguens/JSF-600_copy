// server.js
import express from 'express';
import cors from 'cors';

const app = express();
const port = 3000;

app.use(cors()); // secur pour react vers express
app.use(express.json()); // lecture des Json par express

app.get("/getform", (req, res) => {
  const { prenom, nom } = req.query;
  console.log(`Requête reçue pour : ${prenom} ${nom}`);
  
  res.send(`Bonjour ${prenom} ${nom}, le serveur a bien reçu ta requête GET !`);
});

app.post("/postform", (req, res) => {
  const { prenom, nom} = req.body;
  console.log(`Requete reçus pour le post sur  :  ${prenom} ${nom}`)

  res.send(`Bonjour depuis le post : ${prenom} ${nom}`)
  
})
app.listen(port, () => {console.log(`Serveur prêt sur http://localhost:${port}`);
});






