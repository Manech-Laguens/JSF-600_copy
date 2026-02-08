import { useState, useRef, useEffect } from "react";
import { Hash, UserPlus, EllipsisVertical, LogOut } from "lucide-react";
import InviteCodeModal from "./popups/InviteCodeModal";
import ConfirmationModal from "./popups/ConfirmationModal";
import { fetcher } from "../../../lib/axios";
import { SocketProvider, useSocket } from "../../../context/socketContext";

export default function ServerHeader({
  channel,
  selectedChannel,
  selectedServer,
  onServerLeave,
}) {
  const { socket } = useSocket();
  const apiUrl = import.meta.env.VITE_API_URL;
  const [loading, setLoading] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteCode, setInviteCode] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const dropdownRef = useRef(null);

  //##############################################################
  //                 # BOUTON INVITE CODE #
  //##############################################################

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

  //##############################################################
  //                   # BOUTON MENU #
  //##############################################################

  // Fermer le menu déroulant quand on clique ailleurs
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Quitter le serveur
  const handleLeaveServer = async () => {
    if (!selectedServer) return;

    try {
      await fetcher({
        url: `/servers/${selectedServer}/leave`,
        method: "DELETE",
      });

      // Appeler la fonction callback pour informer le parent
      if (onServerLeave) {
        onServerLeave();
      }
    } catch (err) {
      console.error("Erreur lors de la sortie du serveur:", err);
      alert("Impossible de quitter le serveur");
    } finally {
      setShowConfirmModal(false);
      setShowDropdown(false);
    }
  };

  return (
    <>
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

          {/* Bouton avec menu déroulant */}
          <div className="header-dropdown-container" ref={dropdownRef}>
            <button
              className="header-btn"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <EllipsisVertical size={20} strokeWidth={2} />
            </button>

            {/* Menu déroulant */}
            {showDropdown && (
              <div className="dropdown-menu">
                <button
                  className="dropdown-item"
                  onClick={() => {
                    setShowConfirmModal(true);
                    setShowDropdown(false);
                  }}
                >
                  <LogOut size={16} />
                  <span>Quitter le serveur</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal du code d'invitation */}
      {showInviteModal && inviteCode && (
        <InviteCodeModal
          inviteCode={inviteCode}
          onClose={() => setShowInviteModal(false)}
        />
      )}

      {/* Modal de confirmation */}
      {showConfirmModal && (
        <ConfirmationModal
          title="Quitter le serveur"
          message="Êtes-vous sûr de vouloir quitter ce serveur ?"
          onConfirm={handleLeaveServer}
          onCancel={() => setShowConfirmModal(false)}
          confirmText="Quitter"
          cancelText="Annuler"
          confirmColor="danger"
        />
      )}
    </>
  );
}
