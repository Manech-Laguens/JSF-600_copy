import { useState, useRef, useEffect } from "react";
import { Hash, Users, EllipsisVertical } from "lucide-react";
import MessageList from "./Messagelist";
import MessageInput from "./Messageinput";
import "./ChatArea.css";
import { SocketProvider, useSocket } from "../../context/socketContext";
import axios from "axios";
import { fetcher } from "../../lib/axios";

export default function ChatArea({ channel, selectedChannel }) {
  const [messages, setMessages] = useState({});
  const { socket } = useSocket();
  const apiUrl = import.meta.env.VITE_API_URL;

  // on active le websocket pour les messages des autres utilisateur envoyé par le serveur
  useEffect(() => {
    if (!socket) return;

    socket.on("message_user", (msgUser) => {
      console.log("Borcast ouvert sur message_user : ", msgUser);
      handleNewMessage(msgUser);
    });

    return () => {
      socket.off("message_user");
      socket.off("user_typing_server");
    };
  }, [socket]);

  useEffect(() => {
    if (!selectedChannel) return;

    async function loadHistory() {
      try {
        const response = await fetcher({
          url: `channels/${selectedChannel}/messages`,
          method: "GET",
        });
        setMessages((prev) => ({
          ...prev,
          [selectedChannel]: response.data,
        }));
      } catch (err) {
        console.err(
          "Fail : Requette GET de recuperation des messages dans chatarea.jsx",
        );
      }
    }
    loadHistory();
  }, [selectedChannel]);

  // Gérer les nouveaux messages reçus via WebSocket
  const handleNewMessage = (newMessage) => {
    setMessages((prev) => ({
      ...prev,
      [newMessage.channelId]: [
        ...(prev[newMessage.channelId] || []),
        newMessage,
      ],
    }));
  };

  // Envoyer un message en post ()
  async function handleSend(messageData) {
    if (!messageData || !messageData.content) return;

    try {
      if (messageData.type === "text") {
        console.log(
          "Message de type text entrant dans le handleSend de chatarea.jsx",
        );
        // envoi sur la route avec controle DTO

        console.log(messageData);
        await fetcher({
          url: `channels/${selectedChannel}/messages`,
          method: "POST",
          data: {
            content: messageData.content.trim(),
          },
        });
      } else if (messageData.type === "audio") {
        console.log("Message entrant en audio");

        const formData = new FormData();
        formData.append("file", messageData.file);
        formData.append("channelId", selectedChannel);

        await axios.post(`${apiUrl}/chat/userAudio`, formData);
      }
    } catch (err) {
      // Le catch doit suivre immédiatement la fermeture du try
      console.error("Erreur lors de l'envoi :", err);
    }
  }
  const currentMessages = messages[selectedChannel] || [];
  return (
    <div className="chat-area">
      {/* En-tête du channel */}
      <div className="chat-header">
        <div className="chat-header-left">
          <Hash size={24} strokeWidth={2} />
          <h2>{channel?.name}</h2>
        </div>
        <div className="chat-header-right">
          <button className="header-btn">
            <Users size={20} strokeWidth={2} />
          </button>
          <button className="header-btn">
            <EllipsisVertical size={20} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Liste des messages */}
      <MessageList messages={currentMessages} />

      {/* Zone de saisie */}
      <MessageInput
        channelName={channel?.name}
        selectedChannel={selectedChannel}
        onSendMessage={handleSend}
      />
    </div>
  );
}
