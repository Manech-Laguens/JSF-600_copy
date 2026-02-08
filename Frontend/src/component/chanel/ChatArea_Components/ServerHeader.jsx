import { useState, useRef, useEffect } from "react";
import { Hash, UserPlus, EllipsisVertical, LogOut, Trash2 } from "lucide-react";
import InviteCodeModal from "./popups/InviteCodeModal";
import ConfirmationModal from "./popups/ConfirmationModal";
import { fetcher } from "../../../lib/axios";
import { SocketProvider, useSocket } from "../../../context/socketContext";

import DropdownMenu from "../../ui/DropdownMenu";
import DropdownItem from "../../ui/DropdownItem";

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
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [serverDetails, setServerDetails] = useState(null);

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

  //                # OPTIONS OWNER #

  // récuperer les droits sur le server
  useEffect(() => {
    if (!selectedServer) return;

    async function loadServerDetails() {
      try {
        const response = await fetcher({
          url: `servers/${selectedServer}`,
          method: "GET",
        });

        setServerDetails(response.data);

        const userResponse = await fetcher({
          url: "/me",
          method: "GET",
        });

        const currentUserId = userResponse.data._id;
        const serverOwnerId = response.data.ownerId;
        const isServerOwner = serverOwnerId === currentUserId;

        const isUserAdmin =
          response.data.members?.find((m) => m.userId === currentUserId)
            ?.role === "admin";

        setIsAdmin(isServerOwner || isUserAdmin); // Le propriétaire est aussi considéré comme

        setIsOwner(isServerOwner);
      } catch (err) {
        console.error("Erreur lors du chargement des détails du serveur:", err);
      }
    }

    loadServerDetails();
  }, [selectedServer]);

  // effacer le server
  const handleDeleteServer = async () => {
    if (!selectedServer) return;

    try {
      await fetcher({
        url: `/servers/${selectedServer}`,
        method: "DELETE",
      });

      // Rediriger après suppression
      window.location.reload();
    } catch (err) {
      console.error("Erreur lors de la suppression du serveur:", err);
      alert("Impossible de supprimer le serveur");
    } finally {
      setShowDeleteConfirmModal(false);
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
          {/* Bouton d'invitation - visible uniquement pour les admins */}
          {isAdmin && (
            <button
              className="header-btn"
              onClick={handleShowInviteCode}
              disabled={loading}
            >
              <UserPlus size={20} strokeWidth={2} />
            </button>
          )}

          {/* Dropdown réutilisable */}
          <DropdownMenu
            trigger={
              <button className="header-btn">
                <EllipsisVertical size={20} strokeWidth={2} />
              </button>
            }
            isOpen={showDropdown}
            onToggle={setShowDropdown}
            onClose={() => setShowDropdown(false)}
            position="bottom-right"
            className="header-dropdown-container"
          >
            {/* Bouton de suppression - visible uniquement pour le propriétaire */}
            {isOwner && (
              <DropdownItem
                icon={Trash2}
                text="Supprimer le serveur"
                onClick={() => {
                  setShowDeleteConfirmModal(true);
                  setShowDropdown(false);
                }}
                danger={true}
              />
            )}

            <DropdownItem
              icon={LogOut}
              text="Quitter le serveur"
              onClick={() => {
                setShowConfirmModal(true);
                setShowDropdown(false);
              }}
              danger={true}
            />
          </DropdownMenu>
        </div>
      </div>

      {/* Modal du code d'invitation */}
      {showInviteModal && inviteCode && (
        <InviteCodeModal
          inviteCode={inviteCode}
          onClose={() => setShowInviteModal(false)}
        />
      )}

      {/* Modal de confirmation - Quitter le serveur */}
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

      {/* Modal de confirmation - Supprimer le serveur */}
      {showDeleteConfirmModal && (
        <ConfirmationModal
          title="Supprimer le serveur"
          message="⚠️ Cette action est irréversible ! Êtes-vous sûr de vouloir supprimer définitivement ce serveur ?"
          onConfirm={handleDeleteServer}
          onCancel={() => setShowDeleteConfirmModal(false)}
          confirmText="Supprimer"
          cancelText="Annuler"
          confirmColor="danger"
        />
      )}
    </>
  );
}
