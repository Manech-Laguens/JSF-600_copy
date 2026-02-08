import { useState, useRef, useEffect } from "react";
import { Hash, UserPlus, EllipsisVertical } from "lucide-react";
import MessageList from "./Messagelist";
import MessageInput from "./Messageinput";
import InviteCodeModal from "./popups/InviteCodeModal";
import "./ChatArea.css";
import { SocketProvider, useSocket } from "../../context/socketContext";
import axios from "axios";
import { fetcher } from "../../lib/axios";

export default function ChatArea({ channel, selectedChannel, selectedServer }) {
  const [messages, setMessages] = useState({});
  const { socket, typingUsers, setTypingUsers } = useSocket();
  const apiUrl = import.meta.env.VITE_API_URL;
  const [loading, setLoading] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteCode, setInviteCode] = useState(null);

  // on active le websocket pour les messages des autres utilisateur envoyé par le serveur
  useEffect(() => {
    if (!socket) return;

    socket.on("message_user", (msgUser) => {
      console.log("Borcast ouvert sur message_user : ", msgUser);
      handleNewMessage(msgUser);
    });

    return () => {
      socket.off("message_user");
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
        console.error(
          "Fail : Requette GET de recuperation des messages dans chatarea.jsx",
        );
      }
    }
    loadHistory();
  }, [selectedChannel]);

  // creation de la liste des user qui tape tape et n'arrete pas de taper...
  useEffect(() => {
    if (!socket) return;

    const handleTyping = (data) => {
      const { channelId, userName, isTyping } = data;

      setTypingUsers((prev) => {
        const currentList = prev[channelId] || [];

        if (isTyping) {
          if (!currentList.includes(userName)) {
            return { ...prev, [channelId]: [...currentList, userName] };
          }
        } else {
          // On retire l'utilisateur de la liste.
          return {
            ...prev,
            [channelId]: currentList.filter((u) => u !== userName),
          };
        }
        return prev;
      });
    };

    socket.on("user_typing_server", handleTyping);

    return () => {
      socket.off("user_typing_server", handleTyping);
    };
  }, [socket]);

  // On récupère la liste spécifique au salon actuel
  const usersWriting = typingUsers[selectedChannel] || [];

  const getTypingLabel = () => {
    const usersWriting = typingUsers[selectedChannel] || [];
    if (usersWriting.length === 0) return null;
    if (usersWriting.length === 1)
      return `${usersWriting[0]} est en train d'écrire...`;
    if (usersWriting.length === 2)
      return `${usersWriting[0]} et ${usersWriting[1]} écrivent...`;
    return "Au moins 3 personnes écrivent , ça fait beaucoup non ?";
  };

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

  // affichage du code d'invitation pour le server
  const handleShowInviteCode = async () => {
    if (!selectedServer) {
      console.error("Aucun serveur sélectionné");
      return;
    }

    setLoading(true);
    try {
      const response = await fetcher({
        url: `servers/${selectedServer}`,
        method: "GET",
      });
      // DEBUG
      //console.log("Réponse complète:", selectedServer);
      //console.log("inviteCode direct:", selectedServer.inviteCode);
      //console.log("inviteCode dans data:", selectedServer.data?.inviteCode);

      setInviteCode(response.data?.inviteCode);
      setShowInviteModal(true);
    } catch (err) {
      console.error(
        "Erreur lors de la récupération du code d'invitation:",
        err,
      );
      alert("Impossible de récupérer le code d'invitation");
    } finally {
      setLoading(false);
    }
  };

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
          <button
            className="header-btn"
            onClick={handleShowInviteCode}
            disabled={loading}
          >
            <UserPlus size={20} strokeWidth={2} />
          </button>
          <button className="header-btn">
            <EllipsisVertical size={20} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Liste des messages */}
      <MessageList messages={currentMessages} />

      {/* Zone de notification de frappe */}
      <div className="typing-indicator-container">
        {usersWriting.length > 0 && (
          <div className="typing-indicator">
            <div className="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <span className="typing-text">{getTypingLabel()}</span>
          </div>
        )}
      </div>

      {/* Zone de saisie */}
      <MessageInput
        channelName={channel?.name}
        selectedChannel={selectedChannel}
        onSendMessage={handleSend}
      />
      {/* Modal du code d'invitation */}
      {showInviteModal && inviteCode && (
        <InviteCodeModal
          inviteCode={inviteCode}
          onClose={() => setShowInviteModal(false)}
        />
      )}
    </div>
  );
}
