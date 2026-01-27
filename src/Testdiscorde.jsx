// App.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import './Testdiscorde.css';

const socket = io('http://localhost:3000');

function DiscordClone() {
  const [messages, setMessages] = useState([]);
  const [monMessage, setMonMessage] = useState("");
  const [pseudo, setPseudo] = useState("Peter");
  const [canal, setCanal] = useState("General") // voir comment récuperer ça . peut etre dans le get 

  // ecoute du WEBSOCKET 
  useEffect(() => {
    socket.on("message_utilisateur", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });
    return () => socket.off("message_utilisateur");
  }, []);

  // envoie message par post
  const envoyer = async (e) => {
    e.preventDefault();
    if (!monMessage.trim()) return;

    try {
      await axios.post('http://localhost:3000/api/messages', {
        auteur: pseudo,
        texte: monMessage,
        canal: canal
      });
      setMonMessage(""); // On vide le chanmp une fois l'envoi 
    } catch (err) {
      console.error(`Erreur d'envoi votre message ${texte}`, err);
    }
  };

  return (
    <div className="discord-app">
      <div className="sidebar">
        <h3>Salons</h3>
        <div className="channel active"># général</div>
        <div className="user-settings">
          <input value={pseudo} onChange={(e) => setPseudo(e.target.value)} title="Modifier pseudo" />
        </div>
      </div>

      <div className="chat-area">
        <div className="messages-container">
          {messages.map((m, i) => (
            <div key={i} className="message">
              <div className="avatar">{m.auteur[0]}</div>
              <div className="content">
                <span className="author">{m.auteur}</span>
                <span className="time">{m.timestamp}</span>
                <p className="text">{m.texte}</p>
              </div>
            </div>
          ))}
        </div>

        <form className="input-bar" onSubmit={envoyer}>
          <input 
            placeholder="Envoyer un message dans #général" 
            value={monMessage}
            onChange={(e) => setMonMessage(e.target.value)}
          />
        </form>
      </div>
    </div>
  );
}

export default DiscordClone;