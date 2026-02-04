import { useState, useRef, useEffect } from "react";
import {
  Hash,
  ChevronDown,
  Mic,
  Headphones,
  Settings,
  Circle,
} from "lucide-react";
import "./ChannelList.css";
import { useSocket } from "../../context/socketContext";

// infos remonté
export default function ChannelList({
  serverName,
  channels,
  selectedChannel,
  onChannelChange,
  currentUserStatus,
  onStatusChange,
}) {
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const statusMenuRef = useRef(null);
  const { socket, isTyping, setIstyping } = useSocket();

  // Fermer le menu de statut en cliquant à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        statusMenuRef.current &&
        !statusMenuRef.current.contains(event.target)
      ) {
        setShowStatusMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case "online":
        return "status-online";
      case "idle":
        return "status-idle";
      case "dnd":
        return "status-dnd";
      case "offline":
        return "status-offline";
      default:
        return "status-offline";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "online":
        return "En ligne";
      case "idle":
        return "Inactif";
      case "dnd":
        return "Ne pas déranger";
      case "offline":
        return "Hors ligne";
      default:
        return "En ligne";
    }
  };

  const handleStatusChange = (newStatus) => {
    onStatusChange(newStatus);
    setIstyping(newStatus);
    setShowStatusMenu(false);
  };

  return (
    <div className="channel-list">
      {/* En-tête du serveur */}
      <div className="channel-list-header">
        <h2>{serverName}</h2>
        <ChevronDown size={18} />
      </div>

      {/* Liste des channels */}
      <div className="channel-list-content">
        {channels.map((channel) => (
          <div
            key={channel.id}
            className={`channel-item ${selectedChannel === channel.id ? "active" : ""}`}
            onClick={() => onChannelChange(channel.id)}
          >
            <Hash size={20} strokeWidth={2} />
            <span>{channel.name}</span>
          </div>
        ))}
      </div>

      {/* Profil utilisateur */}
      <div className="user-profile">
        <div className="user-info">
          <div className="user-avatar-wrapper">
            <div className="user-avatar">😊</div>
            <div
              className={`user-status ${getStatusColor(currentUserStatus)}`}
              onClick={() => setShowStatusMenu(!showStatusMenu)}
            >
              {currentUserStatus === "dnd" && <div className="dnd-line"></div>}
            </div>
          </div>
          <div className="user-details">
            <div className="user-name">Vous</div>
            <div className="user-status-text">
              {getStatusLabel(currentUserStatus)}
            </div>
          </div>
        </div>

        <div className="user-controls">
          <button className="control-btn">
            <Mic size={18} />
          </button>
          <button className="control-btn">
            <Headphones size={18} />
          </button>
          <button className="control-btn">
            <Settings size={18} />
          </button>
        </div>
      </div>

      {/* Menu de sélection de statut */}
      {showStatusMenu && (
        <div ref={statusMenuRef} className="status-menu">
          <div className="status-menu-header">Définir un statut</div>
          {[
            { status: "online", label: "En ligne" },
            { status: "idle", label: "Inactif" },
            { status: "dnd", label: "Ne pas déranger" },
            { status: "offline", label: "Invisible" },
          ].map(({ status, label }) => (
            <div
              key={status}
              className="status-menu-item"
              onClick={() => handleStatusChange(status)}
            >
              <Circle size={10} className={getStatusColor(status)} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
