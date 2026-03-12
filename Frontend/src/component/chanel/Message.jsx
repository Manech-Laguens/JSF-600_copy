import { MicIcon, EllipsisVertical } from "lucide-react";
import "./Message.css";
import { useChrono } from "../../hooks/chronoHook";

export default function Message({
  message,
  showAvatar,
  onDeleteMessage,
  currentUserId,
  getUserRole,
}) {
  const authorName =
    message.author?.username || message.authorId?.username || "Utilisateur";

  const authorId =
    message.author?._id || message.authorId?._id || message.authorId || null;
  const messageTimestamp = message.createdAt || message.date;

  const authorAvatar = message.author?.avatar || message.authorId?.avatar; // stocke l'image

  const formatMessageDate = (rawDate) => {
    if (!rawDate) return "";
    const now = new Date();
    const messageDate = new Date(rawDate);

    const timeStr = messageDate.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const diffInDays = Math.floor((now - messageDate) / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) {
      return `Aujourd'hui à ${timeStr}`;
    } else if (diffInDays === 1) {
      return `Hier à ${timeStr}`;
    } else if (diffInDays < 7) {
      const dayName = messageDate.toLocaleDateString("fr-FR", {
        weekday: "long",
      });
      return `${dayName.charAt(0).toUpperCase() + dayName.slice(1)} à ${timeStr}`;
    } else {
      return `${messageDate.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })} à ${timeStr}`;
    }
  };

  const canDeleteMessage = () => {
    if (!currentUserId || !getUserRole) return false;

    const isAuthor = authorId === currentUserId;
    const currentUserRole = getUserRole(currentUserId);
    const authorRole = getUserRole(authorId);

    // ses messages
    if (currentUserRole === "member") {
      return isAuthor;
    }

    // les siens + members + autres admins
    if (currentUserRole === "admin") {
      if (isAuthor) return true;
      if (authorRole === "member" || authorRole === "admin") return true;
      return false; // Pas les messages de l'owner
    }

    // peut delete tout
    if (currentUserRole === "owner") {
      return true;
    }

    return false;
  };

  const handleDelete = (e) => {
    e.stopPropagation();

    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce message ?")) {
      if (onDeleteMessage && message._id) {
        onDeleteMessage(message._id);
      }
    }
  };

  return (
    <div className={`message ${showAvatar ? "with-avatar" : ""}`}>
      {showAvatar ? (
        <div className="message-avatar">
          {authorAvatar ? (
            <img src={authorAvatar} alt="avatar" className="avatar-img" />
          ) : (
            authorName.charAt(0).toUpperCase()
          )}
        </div>
      ) : (
        <div className="message-timestamp-hover">
          {messageTimestamp
            ? new Date(messageTimestamp).toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              })
            : ""}
        </div>
      )}

      <div className="message-content-wrapper">
        {showAvatar && (
          <div className="message-header">
            <span className="message-username">{authorName.toUpperCase()}</span>
            <span className="message-date">
              {formatMessageDate(messageTimestamp)}
            </span>
          </div>
        )}

        <div className="message-content">
          {message.type === "audio" ? (
            <div className="audio-message">
              <div className="audio-icon">
                <MicIcon size={20} />
              </div>
              <div className="audio-progress">
                <div className="audio-progress-bar">
                  <div className="audio-progress-fill"></div>
                </div>
                <div className="audio-duration">{message.duration}</div>
              </div>
              <button className="audio-play-btn">
                <div className="play-icon"></div>
              </button>
            </div>
          ) : (
            message.content
          )}
        </div>
      </div>
      {canDeleteMessage() && (
        <button
          className="delete-button"
          onClick={handleDelete}
          title="Supprimer le message"
        >
          <EllipsisVertical size={16} />
        </button>
      )}
    </div>
  );
}
