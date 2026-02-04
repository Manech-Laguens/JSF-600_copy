import "./MemberList.css";
import { useChrono } from "../../hooks/chronoHook";

export default function MemberList({ users }) {
  const getStatusClass = (status) => {
    switch (status) {
      case "online":
        return "member-status-online";
      case "idle":
        return "member-status-idle";
      case "dnd":
        return "member-status-dnd";
      case "offline":
        return "member-status-offline";
      default:
        return "member-status-offline";
    }
  };

  const onlineUsers = users.filter((u) => u.status !== "offline");

  return (
    <div className="member-list">
      <h3 className="member-list-header">Membres — {onlineUsers.length}</h3>
      <div className="member-list-content">
        {users.map((user) => (
          <div key={user.id} className="member-item">
            <div className="member-avatar-wrapper">
              <div className="member-avatar">{user.avatar}</div>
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
