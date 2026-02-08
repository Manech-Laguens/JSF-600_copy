import "./MemberList.css";
import { useState, useEffect } from "react";
import { fetcher } from "../../lib/axios";

const ROLE_PRIORITY = {
  // a voir comment rendre ca dynamique plus tard
  owner: 1,
  admin: 2,
  member: 3,
};

export default function MemberList({ selectedServer }) {
  const [members, setMembers] = useState([]);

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
            };
          })
          .sort((a, b) => {
            // trie par role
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

  const getStatusClass = (status) => {
    switch (status) {
      case "online":
        return "member-status-online";
      default:
        return "member-status-offline";
    }
  };

  const onlineMembers = members.filter((u) => u.status === "online");

  return (
    <div className="member-list">
      <h3 className="member-list-header">
        Membres - {onlineMembers.length}/{members.length}
      </h3>
      <div className="member-list-content">
        {members.map((user) => (
          <div key={user.id} className="member-item">
            <div className="member-avatar-wrapper">
              <div className="member-avatar">{user.username}</div>
              <div className={`member-status ${getStatusClass(user.status)}`}>
                {user.status === "dnd" && <div className="dnd-line"></div>}
              </div>
            </div>
            <span className="member-name">{user.username}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
