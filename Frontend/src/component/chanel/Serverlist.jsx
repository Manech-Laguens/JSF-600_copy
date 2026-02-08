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
  const { serverList, setServerList } = useSocket([]);
  // const [serverList, setServerList] = useState([]);
  const [popupIsOpen, setPopupIsOpen] = useState(false);
  const [createPopupOpen, setCreatePopupOpen] = useState(false);
  const [joinServerCode, setJoinServerCode] = useState("");
  const [serverDescription, setServerDescription] = useState("");
  const [serverName, setServerName] = useState("");

  async function handleCreateServer(e) {
    e.preventDefault();
    if (!serverName.trim() || !serverDescription.trim()) return;

    const data = {
      nameServer: serverName,
      description: serverDescription,
    };

    console.log("Nom: ", serverName, "Description: ", serverDescription);

    await fetcher({ url: "/servers", method: "POST", data: data });

    loadServers();

    handleCreatePopupChange(false);
  }

  async function handleJoinServer(e) {
    e.preventDefault();
    if (!joinServerCode.trim()) return;
    const data = {
      inviteCode: joinServerCode,
    };

    await fetcher({
      url: `/servers/${joinServerCode}/join`,
      method: "POST",
      data: data,
    });

    loadServers();

    handlePopUpChange(false);
  }

  function handleCreatePopupChange(isOpen) {
    setCreatePopupOpen(isOpen);
    if (!isOpen) {
      setServerName("");
      setServerDescription("");
    }
  }

  //useEffect pour la recuperation des serveurs de l utilisateur
  useEffect(() => {
    async function fetchServers() {
      try {
        const response = await fetcher({ url: "/servers", method: "GET" });
        console.log("Données reçues:", response.data); // ← Ajoutez ce log
        const servers = response.data;
        setServerList(servers);

        if (!selectedServer && servers.length > 0) {
          //pour debug
          //console.log("Premier serveur:", servers[0]);
          //console.log("ID du premier serveur:", servers[0]._id);

          //response._id correspond à  l'objet http et pas aux donnés. c'est pour cela que la vérid est fait au niveau de
          if (servers[0]._id) {
            onServerChange(servers[0]._id);
          }
        }
      } catch (err) {
        console.error(
          "Erreur récupération des serveurs depuis serverlist.jsx :",
          err,
        );
      }
    }
    fetchServers();
  }, []);

  async function loadServers() {
    const response = await fetcher({ url: "/servers", method: "GET" });
    setServerList(response.data);
  }

  function handlePopUpChange(isOpen) {
    setPopupIsOpen(isOpen);
    if (!isOpen) {
      setJoinServerCode("");
    }
  }

  // document.addEventListener("mousedown", handleClickOutside);
  // return () => document.removeEventListener("mousedown", handleClickOutside);

  // useEffect pour la recuperation des serveurs de l utilisateur
  useEffect(() => {
    async function fetchServers() {
      try {
        const response = await fetcher({ url: "/servers", method: "GET" });
        setServerList(response.data);
      } catch (err) {
        console.error(
          "Erreur recuperation des serveurs depuis serverlist.jsx :",
          err,
        );
      }
    }
    fetchServers();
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

      {/* Liste des serveurs  la lisaion */}
      {serverList
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .map((server) => (
          <div key={server._id} className="server-item-wrapper">
            <div
              className={`server-item ${selectedServer === server._id ? "active" : ""}`}
              onClick={() => onServerChange(server._id)}
            >
              {/* Les 2 1er lettres du nom du serveur */}
              {server.nameServer?.substring(0, 2).toUpperCase()}
            </div>

            <div
              className={`server-indicator ${selectedServer === server._id ? "active" : ""}`}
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
        <form onSubmit={handleJoinServer}>
          <input
            type="text"
            value={joinServerCode}
            placeholder="Code du serveur"
            onChange={(e) => setJoinServerCode(e.target.value)}
            autoFocus
          />
          <button type="submit" disabled={!joinServerCode.trim()}>
            Rejoindre
          </button>
        </form>
      </Popup>

      {/* Popup Creer serveur */}
      <Popup
        isOpen={createPopupOpen}
        onClose={() => handleCreatePopupChange(false)}
        title="Créer un serveur"
      >
        <form onSubmit={handleCreateServer}>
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
          <button
            type="submit"
            disabled={!serverName.trim() || !serverDescription.trim()}
          >
            Créer
          </button>
        </form>
      </Popup>
    </div>
  );
}
