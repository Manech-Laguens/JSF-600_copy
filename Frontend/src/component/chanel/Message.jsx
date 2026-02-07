import { MicIcon } from "lucide-react";
import "./Message.css";
import { useChrono } from "../../hooks/chronoHook";

export default function Message({ message, showAvatar }) {
  const authorName =
    message.author?.username || message.authorId?.username || "Utilisateur";

  const messageTimestamp = message.createdAt || message.date;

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

  return (
    <div className={`message ${showAvatar ? "with-avatar" : ""}`}>
      {showAvatar ? (
        <div className="message-avatar">
          {message.author?.avatar || authorName.charAt(0).toUpperCase()}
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
    </div>
  );
}
