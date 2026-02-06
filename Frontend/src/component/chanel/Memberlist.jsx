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

  // useEffect(() => {
  //   if (!selectedServer) return;

  //   const fetchMembers = async () => {
  //     const response = await fetcher({
  //       url: `/servers/${selectedServer}/members`,
  //       method: "GET",
  //     });

  //     const transformed = response.data

  //       .map((member) => ({
  //         id: member.userId._id,
  //         username: member.userId.username,
  //         name: member.userId.name,
  //         status: member.userId.status,
  //         role: member.role,
  //       }))

  //       .sort((a, b) => {
  //         const roleDiff = ROLE_PRIORITY[a.role] - ROLE_PRIORITY[b.role];
  //         if (roleDiff !== 0) return roleDiff;
  //         return a.username.localeCompare(b.username);
  //       }); // d'abord le role puis le nom

  //     setMembers(transformed);
  //   };

  //   fetchMembers();
  // }, [selectedServer]);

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
