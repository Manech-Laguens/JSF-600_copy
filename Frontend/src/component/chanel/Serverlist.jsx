import { Hash, Plus, ArrowBigRightDash } from "lucide-react";
import "./ServerList.css";
import { useChrono } from "../../hooks/chronoHook";
import { useState, useRef, useEffect } from "react";

export default function ServerList({
  servers,
  selectedServer,
  onServerChange,
}) {
  const [popupIsOpen, setPopupIsOpen] = useState(false);
  const [joinServerCode, setServerCode] = useState("");
  const popupRef = useRef(null);

  function handleJoinServer() {
    console.log("Code:", joinServerCode);
    setPopupIsOpen(false);
  }

  useEffect(() => {
    function handleClickOutside(e) {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setPopupIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="server-list">
      {/* Icône Home */}
      <div className="server-item-wrapper">
        <div className="server-item server-home">
          <Hash size={28} strokeWidth={2.5} />
        </div>
        <div className="server-indicator"></div>
      </div>

      <div className="server-separator"></div>

      {/* Liste des serveurs */}
      {servers.map((server) => (
        <div key={server.id} className="server-item-wrapper">
          <div
            className={`server-item ${selectedServer === server.id ? "active" : ""}`}
            onClick={() => onServerChange(server.id)}
          >
            {server.icon}
          </div>

          <div
            className={`server-indicator ${selectedServer === server.id ? "active" : ""}`}
          ></div>

          <div className="server-tooltip">{server.name}</div>
        </div>
      ))}

      {/* Bouton Ajouter serveur */}
      <div className="server-item-wrapper">
        <div className="server-item server-add">
          <Plus size={24} strokeWidth={2.5} />
          <div className="server-tooltip">Créer un serveur</div>
        </div>
      </div>

      {/* Bouton rejoindre un serveur */}
      <div
        className="server-item-wrapper"
        onClick={() => !popupIsOpen && setPopupIsOpen(true)}
        style={{ pointerEvents: popupIsOpen ? "none" : "auto" }}
      >
        <div
          className={`server-item server-join ${popupIsOpen ? "disabled" : ""}`}
        >
          <ArrowBigRightDash size={24} strokeWidth={2.5} />
          <div className="server-tooltip">Rejoindre un serveur</div>
        </div>
      </div>

      {popupIsOpen && (
        <>
          <div
            className="popup-overlay"
            onClick={() => setPopupIsOpen(false)}
          ></div>
          <div className="PopUp" ref={popupRef}>
            <input
              type="text"
              value={joinServerCode}
              placeholder="Code du serveur"
              onChange={(e) => setServerCode(e.target.value)}
            />
            <button type="button" onClick={handleJoinServer}>
              Rejoindre
            </button>
          </div>
        </>
      )}
    </div>
  );
}
