import { useState, useRef, useEffect } from "react";
import { Hash, ChevronDown, LogOut, Circle, Plus, Trash } from "lucide-react";
import "./ChannelList.css";
import { useSocket } from "../../context/socketContext";
import { fetcher } from "../../lib/axios";
import Popup from "./Popup";

// infos remonté chat.jsx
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
  const { isStatus, setIsStatus, pseudo, avatar, setAvatar } = useSocket();
  const [hoveredChannelId, setHoveredChannelId] = useState(null);
  const [newChannelName, setNewChannelName] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const { idServer, idUser } = useSocket();
  const [localChannels, setLocalChannels] = useState(channels);
  const avatarInputRef = useRef(null);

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
    setLocalChannels(channels);

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [channels]);

  useEffect(() => {
    const handleSendStatus = (event) => {};
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "online":
        return "status-online";
      case "offline":
        return "status-offline";
      case "dnd":
        return "status-dnd";
      default:
        return "status-offline";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "online":
        return "En ligne";
      case "ne pas deranger":
        return "dnd";
      case "offline":
        return "Hors ligne";
      default:
        return "En ligne";
    }
  };

  const handleStatusChange = (newStatus) => {
    onStatusChange(newStatus);
    setIsStatus(newStatus);
    setShowStatusMenu(false);
  };

  // Fonction de déconnexion
  const handleLogout = async () => {
    try {
      await fetcher({
        url: "/auth/logout",
        method: "POST",
      });

      // Rediriger vers la page de connexion ou rafraîchir la page
      window.location.href = "/"; // Adapter selon votre routing
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 1_000_000) {
      alert("Image trop lourde (max 1MB)");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement("canvas");
        canvas.width = 64;
        canvas.height = 64;
        const contx = canvas.getContext("2d");
        contx.drawImage(img, 0, 0, 64, 64);
        const resizedBase64 = canvas.toDataURL("image/png", 0.8);

        fetcher({
          url: "/me/avatar",
          method: "PATCH",
          data: { avatar: resizedBase64 },
        });
        setAvatar(resizedBase64);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  // creation du chan
  const handleCreateChannel = async (e) => {
    e.preventDefault();
    if (!newChannelName.trim() || !idServer) return;

    await fetcher({
      url: `/servers/${idServer}/channels`,
      method: "POST",
      data: { name: newChannelName.trim() },
    });

    setNewChannelName("");
    setCreateOpen(false);
    loadChannels();
  };

  const handleDeleteChannel = async (channelId, e) => {
    e.stopPropagation(); // comme ca on cilque pas sur le chan en meme temps

    if (!idServer || !channelId) return;

    const response = await fetcher({
      url: `/channels/${channelId}`,
      method: "DELETE",
    });

    loadChannels();
  };

  // refresh de chan comme pour les serv
  async function loadChannels() {
    if (!idServer) return;

    const response = await fetcher({
      url: `/servers/${idServer}/channels`,
      method: "GET",
    });
    if (response.data) {
      setLocalChannels(response.data);

      // Sélectionner le dernier channel créé
      if (response.data.length > 0) {
        const lastChannel = response.data[response.data.length - 1];
        onChannelChange(lastChannel._id);
      }
    }
  }

  return (
    <div className="channel-list">
      {/* En-tête du serveur */}
      <div className="channel-list-header">
        <h2>{serverName}</h2>
        <button
          className="channel-add-btn"
          onClick={() => setCreateOpen(!createOpen)}
        >
          <Plus size={18} />
        </button>
      </div>
      <Popup
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Créer un channel"
      >
        <form onSubmit={handleCreateChannel}>
          <input
            type="text"
            value={newChannelName}
            onChange={(e) => setNewChannelName(e.target.value)}
            placeholder="Nom du channel"
            autoFocus
          />
          <button type="submit" disabled={!newChannelName.trim()}>
            Créer
          </button>
        </form>
      </Popup>

      {/* Liste des channels */}
      <div className="channel-list-content">
        {localChannels.map((channel) => (
          <div
            key={channel._id}
            className={`channel-item ${selectedChannel === channel._id ? "active" : ""}`}
            onClick={() => onChannelChange(channel._id)}
            onMouseEnter={() => setHoveredChannelId(channel._id)}
            onMouseLeave={() => setHoveredChannelId(null)} // permet de faire apparaitre la poubelle sur hover
          >
            <Hash size={20} strokeWidth={2} />
            <span>{channel.name}</span>

            {hoveredChannelId === channel._id && (
              <button
                className="channel-delete-btn"
                onClick={(e) => handleDeleteChannel(channel._id, e)}
                title="Supprimer le channel"
              >
                <Trash size={16} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Profil utilisateur */}
      <div className="user-profile">
        <div className="user-info">
          <div className="user-avatar-wrapper">
            <div
              className="user-avatar clickable"
              onClick={() => avatarInputRef.current.click()}
            >
              {avatar ? (
                <img src={avatar} alt="avatar" className="avatar-img" />
              ) : (
                ":)"
              )}
            </div>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleAvatarChange}
            />
            <div
              className={`user-status ${getStatusColor(currentUserStatus)}`}
              onClick={() => setShowStatusMenu(!showStatusMenu)}
            >
              {currentUserStatus === "dnd" && <div className="dnd-line"></div>}
            </div>
          </div>
          <div className="user-details">
            <div className="user-name">{pseudo}</div>
            <div className="user-status-text">
              {getStatusLabel(currentUserStatus)}
            </div>
          </div>
        </div>

        <div className="user-controls">
          <button className="control-btn" onClick={handleLogout}>
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* Menu de sélection de statut */}
      {showStatusMenu && (
        <div ref={statusMenuRef} className="status-menu">
          <div className="status-menu-header">Définir un statut</div>
          {[
            { status: "online", label: "En ligne" },
            // { status: "idle", label: "Inactif" },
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
