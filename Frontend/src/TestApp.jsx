import { useState, useEffect } from "react";
import "./App.css";
import axios from "axios";

function FormulaireDynamique() {
  const [prenomSaisi, setPrenomSaisi] = useState("");
  const [nomSaisi, setNomSaisi] = useState("");
  const [messageServeur, setMessageServeur] = useState("");
  const [messageServeur2, setMessageServeur2] = useState("");
  // tentative historiqiue
  const [historiqueGet, setHistoriqueGet] = useState([]);
  const [historiquePost, setHistoriquePost] = useState([]);

  const envoyerDonnees = async () => {
    try {
      // On utilise les variables du State à la place du texte fixe
      const response = await axios.get("http://localhost:3000/getform", {
        params: {
          prenom: prenomSaisi,
          nom: nomSaisi,
        },
      });
      const response_post = await axios.post("http://localhost:3000/postform", {
        prenom: prenomSaisi,
        nom: nomSaisi,
      });

      setHistoriqueGet((prev) => [...prev, response.data]);
      setHistoriquePost((prev) => [...prev, response_post.data]);

      setMessageServeur(response.data);
      setMessageServeur2(response_post.data);
    } catch (error) {
      setMessageServeur("Erreur de connexion get ou post");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Test avec variables</h2>

      {/* Input pour le Prénom */}
      <input
        type="text"
        placeholder="Ton prénom"
        value={prenomSaisi}
        onChange={(e) => setPrenomSaisi(e.target.value)}
      />

      {/* Input pour le Nom */}
      <input
        type="text"
        placeholder="Ton nom"
        value={nomSaisi}
        onChange={(e) => setNomSaisi(e.target.value)}
      />

      <button onClick={envoyerDonnees}>Envoyer au serveur</button>

      <p style={{ color: "green", marginTop: "20px" }}>
        Réponse : {messageServeur}
      </p>

      <p style={{ color: "green", marginTop: "20px" }}>
        Réponse : {messageServeur2}
      </p>

      <div>
        <h3>Historique get</h3>
        <div style={{ color: "red" }}>
          {historiqueGet.map((msg, index) => (
            <p key={index}> # {msg}</p>
          ))}
        </div>

        <div>
          <h3>Historique Post</h3>
          <div style={{ color: "green" }}>
            {historiquePost.map((msg, index) => (
              <p key={index}> # {msg} </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default FormulaireDynamique;
