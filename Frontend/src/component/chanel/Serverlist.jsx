import { Hash, Plus, ArrowBigRightDash } from "lucide-react";
import "./ServerList.css";
import { useChrono } from "../../hooks/chronoHook";
import { fetcher } from "../../lib/axios";
import { useState, useRef, useEffect } from "react";
import Popup from "./Popup";
import { Socket } from "socket.io-client";
import { useSocket } from "../../context/socketContext";

export default function ServerList({
  servers,
  selectedServer,
  onServerChange,
}) {
  // const Usestate pour l'info creation
  const [nameServer, setNameSever] = useState("");
  const [descriptionServer, setDescritptionServer] = useState("");
  const { idChannel, setIdChannel } = useSocket();
  const [popupIsOpen, setPopupIsOpen] = useState(false);
  const [createPopupOpen, setCreatePopupOpen] = useState(false);
  const [joinServerCode, setJoinServerCode] = useState("");
  const [serverName, setServerName] = useState("");
  const [serverDescription, setServerDescription] = useState("");

  async function handleAddServer(e) {
    e.preventDefault();
    const data = {
      nameServer: nameServer,
      description: descriptionServer,
    };
    await fetcher({ url: "/servers", method: "POST", data });
  }

  function handleCreateServer() {
    if (!serverName.trim() || !serverDescription.trim()) return;
    console.log("Nom: ", serverName, "Description: ");
    console.log("Description: ", serverDescription);
    handleCreatePopupChange(false);

    const data = {
      serverName: nameServer,
      serverDescription: descriptionServer,
    };
    fetcher({ url: "/servers", method: "POST", data });

    // logique de creation ici pour après
  }

  function handleCreatePopupChange(isOpen) {
    setCreatePopupOpen(isOpen);
    if (!isOpen) {
      setServerName("");
      setServerDescription("");
    }
  }

  function handlePopUpChange(isOpen) {
    setPopupIsOpen(isOpen);
    if (!isOpen) {
      setJoinServerCode("");
    }
  }

  function handleJoinServer() {
    if (!joinServerCode.trim()) return;
    console.log("Code: ", joinServerCode);
    handlePopUpChange(false);
  }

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
            {/* {server.icon} */}
          </div>

          <div
            className={`server-indicator ${selectedServer === server.id ? "active" : ""}`}
          ></div>

          <div className="server-tooltip">{server.name}</div>
        </div>
      ))}

      {/* creer serveur */}
      <div
        className="server-item-wrapper"
        onClick={() => !createPopupOpen && handleCreatePopupChange(true)}
        style={{ pointerEvents: createPopupOpen ? "none" : "auto" }}
      >
        <div
          className={`server-item server-add ${createPopupOpen ? "disabled" : ""}`}
        >
          <Plus size={24} strokeWidth={2.5} />
          <div className="server-tooltip">Créer un serveur</div>
        </div>
      </div>

      {/* rejoindre un serveur */}
      <div
        className="server-item-wrapper"
        onClick={() => !popupIsOpen && handlePopUpChange(true)}
        style={{ pointerEvents: popupIsOpen ? "none" : "auto" }}
      >
        <div
          className={`server-item server-join ${popupIsOpen ? "disabled" : ""}`}
        >
          <ArrowBigRightDash size={24} strokeWidth={2.5} />
          <div className="server-tooltip">Rejoindre un serveur</div>
        </div>
      </div>

      {/* Popup rejoindre serv */}
      <Popup
        isOpen={popupIsOpen}
        onClose={() => handlePopUpChange(false)}
        title="Rejoindre un serveur"
      >
        <input
          type="text"
          value={joinServerCode}
          placeholder="Code du serveur"
          onChange={(e) => setJoinServerCode(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleJoinServer()}
          autoFocus
        />
        <form
          type="form"
          onClick={handleJoinServer}
          disabled={!joinServerCode.trim()}
        >
          Rejoindre
        </form>
      </Popup>

      {/* Popup Creer serveur */}
      <Popup
        isOpen={createPopupOpen}
        onClose={() => handleCreatePopupChange(false)}
        title="Créer un serveur"
      >
        <input
          type="text"
          value={serverName}
          placeholder="Nome du serveur"
          onChange={(e) => setServerName(e.target.value)}
          autoFocus // permet de remplir directement sans avoir a cliquer dessus
        />
        <textarea
          value={serverDescription}
          placeholder="Description du serveur"
          onChange={(e) => setServerDescription(e.target.value)}
          rows={4}
        />
        <form
          type="form"
          onSubmit={handleCreateServer}
          disabled={!serverName.trim() || !serverDescription.trim()}
        >
          Créer
        </form>
      </Popup>
    </div>
  );
}
