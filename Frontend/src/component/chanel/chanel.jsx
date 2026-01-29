import { useState, useEffect } from "react";
import "./chanel.css";

function ChatPage() {
  const [messages, setMessages] = useState([
    {
      auteur: "System",
      texte: "Bienvenue sur le serveur !",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      avatar: "S",
    },
  ]);

  const [nouveauMsg, setNouveauMsg] = useState("");

  const handleSend = (e) => {
    e.preventDefault();
    if (!nouveauMsg.trim()) return;

    const msg = {
      id: Date.now(),
      auteur: "Moi",
      texte: nouveauMsg,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      avatar: "M",
    };

    setMessages([...messages, msg]);
    setNouveauMsg("");
  };

  return (
    <div className="discord-layout">
      <nav className="sidebar">
        <div className="server-header">Mon Serveur</div>
        <div className="channels-list">
          <div className="channel active"># général</div>
          <div className="channel"># aide-code</div>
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
          {messages.map((m) => (
            <div key={m.id} className="message-item">
              <div className="message-avatar">{m.avatar}</div>
              <div className="message-content">
                <div className="message-info">
                  <span className="message-author">{m.auteur}</span>
                  <span className="message-date">{m.timestamp}</span>
                </div>
                <p className="message-text">{m.texte}</p>
              </div>
            </div>
          ))}
        </div>

        <form className="message-form" onSubmit={handleSend}>
          <div className="input-wrapper">
            <input
              type="text"
              placeholder="Envoyer un message dans #général"
              value={nouveauMsg}
              onChange={(e) => setNouveauMsg(e.target.value)}
            />
          </div>
        </form>
      </main>
    </div>
  );
}

export default ChatPage;
