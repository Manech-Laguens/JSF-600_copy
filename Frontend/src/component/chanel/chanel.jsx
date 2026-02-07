import { useState, useEffect, useRef } from "react";
import { useSocket, idChannel } from "../../context/socketContext";
import "./chanel.css";
import axios from "axios";
import { useChrono } from "../../hooks/chronoHook";
import { fetcher } from "../../lib/axios";

export default function ChatPage() {
  const typingTimeoutRef = useRef(null);

  const { socket, isTyping, setIstyping } = useSocket();
  const { temps, startChrono, stopChrono } = useChrono();

  const [messages_serveur, setMessagesServer] = useState([]);
  const [messages_user, setMessagesUser] = useState("");

  // on active le websocket pour les messages des autres utilisateur envoyé par le serveur
  useEffect(() => {
    if (!socket) return;

    socket.on("message_serveur", (msgServer) => {
      setMessagesServer((prev) => [...prev, msgServer]);
    });

    return () => {
      socket.off("message_serveur");
      socket.off("user_typing_server");
    };
  }, [socket]);

  async function handleSend(e) {
    e.preventDefault();

    if (!messages_user.trim()) return;

    const data = { text: messages_user.trim() };

    try {
      // envoie du message utilisateur vers le serveur
      await fetcher("/chat/userSend", { data: data, method: "POST" });

      // on efface la barre de saisi pour le message
      setMessagesUser("");
    } catch (err) {
      console.error(
        "Erreur lors de l 'envoie du message utilisateur vers le serveur ",
      );
      console.error(err);
    }
  }

  //########################################
  // gestion pour le istyping

  // pour le desactier au bous d un certain temps avec un chrono genre 5 sec sans augmentation de text

  const handlechange = (e) => {
    const textValue = e.target.value;
    setMessagesUser(textValue);

    // on envoie l info que le user ecrit
    if (!isTyping && textValue.length > 0) {
      setIstyping(true);
      socket.emit("user_typing", {
        userName: "Utilisateur ",
        isTyping: true,
      });
    }

    // si l user tape alors on remet à zéro le compteur
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // On lance un nouveau compte à rebours
    typingTimeoutRef.current = setTimeout(() => {
      setIstyping(false);
      socket.emit("user_typing", {
        userName: "utilisateur ",
        isTyping: false,
      });
      // on relance le compteur avec le 5000ms pour qu'il soit comparé avec le SerTimeout
      typingTimeoutRef.current = null;
    }, 5000);

    //si le user efface tout
    if (textValue.length === 0) {
      setIstyping(false);
      socket.emit("user_typing", { userName: "Utilisateur", isTyping: false });
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    }
  };

  //##################################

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
              onChange={handlechange}
            />
          </div>
        </form>
      </main>
    </div>
  );
}
