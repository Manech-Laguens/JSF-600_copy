import { useState, useEffect } from "react";
import "./chanel.css";
import axios from "axios";
import { io } from "socket.io-client";

const socket = io("http://localhost:3000");

export default function ChatPage() {
  const [messages_serveur, setMessagesServer] = useState([]);
  const [messages_user, setMessagesUser] = useState("");

  // on active le websocket pour les messages des autres utilisateur envoyé par le serveur
  useEffect(() => {
    socket.on("message_serveur", (msgServer) => {
      setMessagesServer((prev) => [...prev, msgServer]);
    });
    return () => socket.off("message_serveur");
  }, []);

  async function handleSend(e) {
    e.preventDefault();

    // message vide
    if (!messages_user.trim()) return;
    //  voir renvoyer un message

    // const time = new Date().toLocaleTimeString([], {
    //   hour: "2-digit",
    //   minute: "2-digit",
    // });

    const data = { text: messages_user.trim() };

    try {
      // envoie du message utilisateur vers le serveur
      await axios.post("http://localhost:3000/chat/userSend", data);

      // on efface la barre de saisi pour le message
      setMessagesUser("");
    } catch (err) {
      console.error(
        "Erreur lors de l 'envoie du message utilisateur vers le serveur ",
      );
      console.error(err);
    }
  }

  return (
    <div className="discord-layout">
      <nav className="sidebar">
        <div className="server-header">Mon Serveur</div>
        <div className="channels-list">
          /* faire un map pour tous les chanel */
          <div className="channel"># random</div>
        </div>
        <div className="user-profile">
          <div className="mini-avatar">M</div>
          <div className="user-info">
            <span className="username">Moi</span>
            <span className="user-id">#0001</span>
          </div>
        </div>
      </nav>

      <main className="chat-container">
        <header className="chat-header">
          <span className="hashtag">#</span> général
        </header>

        <div className="message-list">
          {messages_serveur.map((m) => (
            <div key={/*m.id || */ m.index} className="message-item">
              {/* <div className="message-avatar">{m.avatar}</div> */}
              <div className="message-content">
                <div className="message-info">
                  {<span className="message-author">{m.auteur}</span>}
                  {<span className="message-date">{m.date}</span>}
                </div>
                <p className="message-text">{m.text}</p>
              </div>
            </div>
          ))}
        </div>

        <form className="message-form" onSubmit={handleSend}>
          <div className="input-wrapper">
            <input
              type="text"
              placeholder="Envoyer un message dans #général"
              value={messages_user}
              onChange={(e) => setMessagesUser(e.target.value)}
            />
          </div>
        </form>
      </main>
    </div>
  );
}
