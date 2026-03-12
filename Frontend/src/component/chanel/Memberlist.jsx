import "./MemberList.css";
import { useState, useEffect } from "react";
import { fetcher } from "../../lib/axios";
import { useSocket } from "../../context/socketContext";
import { Crown, ShieldCheck } from "lucide-react";
import { BanModal, BanModalTotal } from "../modals/BanModal";

const ROLE_PRIORITY = {
  // a voir comment rendre ca dynamique plus tard
  owner: 1,
  admin: 2,
  member: 3,
};

export default function MemberList({ selectedServer }) {
  const [members, setMembers] = useState([]);
  const { socket, idUser } = useSocket();
  const [selectedMemberMenu, setSelectedMemberMenu] = useState(null);
  const [isBanModalOpen, setIsBanModalOpen] = useState(false);
  const [isPermaBanModalOpen, setIsPermaBanModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [banDuration, setBanDuration] = useState(10); // 10 min par defaut pour eviter les erreurs de ban permanant

  // le role du l'utilisateur
  const currentUserMember = members.find((m) => m.id === idUser);
  // les deux seul profil a pouvoir ouvir le menu deroulant
  const canManage =
    currentUserMember?.role === "owner" || currentUserMember?.role === "admin"; // L'anneau unique et les autres anneaux

  const handleRoleChange = async (memberId, newRole) => {
    try {
      await fetcher({
        url: `/servers/${selectedServer}/members/${memberId}`,
        method: "PUT",
        data: { role: newRole },
      });

      // On remet a jour apres la modif. dynamqiue mais faudrait la broadcast ou pas
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m)),
      );
      setSelectedMemberMenu(null); // Fermer le menu
    } catch (err) {
      console.error("Erreur changement de rôle:", err);
    }
  };
  // envoie de la requette pour la banissement d'un user par le owner
  const handlekick = async (memberId) => {
    try {
      await fetcher({
        url: `/servers/kick/${selectedServer}/members/kick`,
        method: "PUT",
        data: { userId: memberId },
      });

      console.log("lancement requetkick");

      setSelectedMemberMenu(null); // Fermer le menu
    } catch (err) {
      console.error("Erreur lors du kick:", err);
    }
  };

  const handleBan = async (memberId) => {
    try {
      await fetcher({
        url: `/servers/ban/${selectedServer}/members/ban`,
        method: "PUT",
        data: { userId: memberId, duration: banDuration },
      });

      console.log("lancement requetban");

      setSelectedMemberMenu(null); // Fermer le menu
      setIsBanModalOpen(false);
    } catch (err) {
      console.error("Erreur lors du bannisement:", err);
    }
  };
  // voir pour faire une deuxieme validation en acte irréversible
  const openBanModule = (user) => {
    setSelectedUser(user);
    setIsBanModalOpen(true);
  };

  const openBanModuleT = (user) => {
    setSelectedUser(user);
    setBanDuration(null);
    setIsPermaBanModalOpen(true);
  };

  useEffect(() => {
    // controlle qu'un serveur est bien selectionné
    if (!selectedServer) {
      console.log("MemberList: Aucun serveur sélectionné");
      return;
    }

    const fetchMembers = async () => {
      try {
        const response = await fetcher({
          url: `/servers/${selectedServer}/members`,
          method: "GET",
        });

        console.log("retour du GET :", response.data);

        const rawData = response.data || [];

        const transformed = rawData
          .map((member) => {
            return {
              id: member.userId._id,
              username: member.userId.username,
              name: member.userId.name,
              status: member.userId.status || "offline",
              role: member.role,
              avatar: member.userId.avatar || null,
            };
          })
          .sort((a, b) => {
            // trie par role et don de rol 99 pour un classe en cas de pb avec un nouveau role en bdd
            const priorityA = ROLE_PRIORITY[a.role] || 99;
            const priorityB = ROLE_PRIORITY[b.role] || 99;
            const roleDiff = priorityA - priorityB;

            if (roleDiff !== 0) return roleDiff;
            // trie par ordre alphabétique si meme role
            return a.username.localeCompare(b.username);
          });

        setMembers(transformed);
      } catch (err) {
        console.error("Erreur lors de la récupération des membres:", err);
      }
    };

    fetchMembers();
  }, [selectedServer]);

  useEffect(() => {
    if (!socket) return;
    // Changement du status
    const handleStatusUpdate = (data) => {
      console.log("Statut reçu pour un membre :", data);
      setMembers((prevMembers) =>
        prevMembers.map((member) =>
          member.id === data.userId
            ? { ...member, status: data.status }
            : member,
        ),
      );
    };

    //Bannissement
    const handleBanSocket = (data) => {
      setMembers((prev) =>
        prev.filter((members) => members.id !== data.userId),
      );
      console.log("le data.userId : ", data.userId);
      console.log("le idUser : ", idUser);

      if (data.userId === idUser) {
        let messageBan = "";

        switch (data.typeban) {
          case "KICK":
            messageBan =
              "Vous avez été expulsé du serveur.C'est probablement pour votre comportement! Vous pouvez essayer de revenir avec une invitation.";
            break;

          case "TEMP_BAN":
            messageBan = `Vous avez été banni temporairement pour une durée de ${data.duration} minutes. Réfléchissez à vos actes !`;
            break;

          case "PERMA_BAN":
            messageBan =
              "Vous avez été banni définitivement de ces lieux. Ne revenez plus jamais.";
            break;
        }

        alert(messageBan);
        window.location.href = "/chat";
      }
    };

    socket.on("user_status_updated", handleStatusUpdate);
    socket.on("banMember", handleBanSocket);

    return () => {
      socket.off("user_status_updated", handleStatusUpdate);
      socket.off("banMember", handleBanSocket);
    };
  }, [socket, idUser]);

  const getStatusClass = (status) => {
    switch (status) {
      case "online":
        return "member-status-online";
      case "dnd":
        return "member-status-dnd";
      case "idle":
        return "member-status-idle";
      case "offline":
        return "member-status-offline";
      default:
        return "member-status-offline";
    }
  };

  const groupedMembers = members.reduce((accumul, member) => {
    const role = member.role;
    if (!accumul[role]) accumul[role] = [];
    accumul[role].push(member);
    return accumul;
  }, {});

  const roleOrder = ["owner", "admin", "member"];

  const onlineMembersCount = members.filter(
    (u) => u.status !== "offline",
  ).length;

  return (
    <div className="member-list" onClick={() => setSelectedMemberMenu(null)}>
      <h3 className="member-list-header">
        Membres — {onlineMembersCount}/{members.length}
      </h3>

      <div className="member-list-content">
        {roleOrder.map((role) => {
          const usersInRole = groupedMembers[role];
          if (!usersInRole || usersInRole.length === 0) return null;

          return (
            <div key={role} className="member-group">
              <h4 className="role-category-title">
                {role === "owner" ? "Owner" : role.toUpperCase()} —{" "}
                {usersInRole.length}
              </h4>

              {usersInRole.map((user) => (
                <div key={user.id} className="member-item-wrapper">
                  <div
                    className="member-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (canManage && user.id !== idUser) {
                        setSelectedMemberMenu(
                          selectedMemberMenu === user.id ? null : user.id,
                        );
                      }
                    }}
                  >
                    <div className="member-avatar-wrapper">
                      <div className="member-avatar">
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt="avatar"
                            className="avatar-img"
                          />
                        ) : (
                          user.username.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div
                        className={`member-status ${getStatusClass(user.status)}`}
                      >
                        {user.status === "dnd" && (
                          <div className="dnd-line"></div>
                        )}
                      </div>
                    </div>

                    <span className={`member-name role-${role}`}>
                      {user.username}
                    </span>

                    {user.role === "owner" && (
                      <Crown
                        size={14}
                        className="owner-icon"
                        fill="currentColor"
                      />
                    )}

                    {user.role === "admin" && (
                      <ShieldCheck size={14} className="admin-icon" />
                    )}
                  </div>

                  {selectedMemberMenu === user.id && (
                    <div
                      className="role-menu"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {currentUserMember?.role === "owner" &&
                        user.role !== "owner" && (
                          <button
                            onClick={() => handleRoleChange(user.id, "owner")}
                          >
                            Promouvoir Owner
                          </button>
                        )}

                      {user.role === "member" && (
                        <button
                          onClick={() => handleRoleChange(user.id, "admin")}
                        >
                          Promouvoir Admin
                        </button>
                      )}

                      {user.role === "admin" &&
                        currentUserMember?.role === "owner" && (
                          <button
                            onClick={() => handleRoleChange(user.id, "member")}
                          >
                            Rétrograder Membre
                          </button>
                        )}

                      {(user.role === "admin" || user.role === "member") &&
                        currentUserMember?.role === "owner" && (
                          <button onClick={() => handlekick(user.id)}>
                            Bannir ce membre
                          </button>
                        )}

                      {(user.role === "admin" || user.role === "member") &&
                        currentUserMember?.role === "owner" && (
                          <button onClick={() => openBanModule(user)}>
                            Bannir Temporairement
                          </button>
                        )}

                      {(user.role === "admin" || user.role === "member") &&
                        currentUserMember?.role === "owner" && (
                          <button onClick={() => openBanModuleT(user)}>
                            ! Ban Permanent !
                          </button>
                        )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <BanModal
        isOpen={isBanModalOpen}
        onClose={() => setIsBanModalOpen(false)}
        user={selectedUser}
        duration={banDuration}
        setDuration={setBanDuration}
        onConfirm={handleBan}
      />
      <BanModalTotal
        isOpen={isPermaBanModalOpen}
        onClose={() => setIsPermaBanModalOpen(false)}
        user={selectedUser}
        onConfirm={handleBan}
      />
    </div>
  );
}
