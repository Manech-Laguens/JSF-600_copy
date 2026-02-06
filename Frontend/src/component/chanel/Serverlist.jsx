import { Hash, Plus, ArrowBigRightDash } from "lucide-react";
import "./ServerList.css";
import { useChrono } from "../../hooks/chronoHook";
import { fetcher } from "../../lib/axios";
import { useState, useRef, useEffect } from "react";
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
  const { idChannel, setIdChannel } = useSocket("");
  const [serverList, setServerList] = useState([]);

  async function handleAddServer(e) {
    e.preventDefault();
    const data = {
      nameServer: nameServer,
      description: descriptionServer,
    };
    await fetcher({ url: "/servers", method: "POST", data });
  }
  const [popupIsOpen, setPopupIsOpen] = useState(false);
  const [joinServerCode, setServerCode] = useState("");
  const popupRef = useRef(null);

  function handleJoinServer() {}

  useEffect(() => {
    function handleClickOutside(e) {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setPopupIsOpen(false);
      }
      if (setPopupIsOpen == false) {
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  //useEffect pour la recuperation des serveurs de l utilisateur
  useEffect(() => {
    async function fetchServers() {
      try {
        const response = await fetcher({ url: "/servers", method: "GET" });
        setServerList(response.data);
        try {
          console.log(response._id);
        } catch (err) {
          console.error(
            "Pas de id pour le serveur reçus depuis serverlist.jsx",
          );
        }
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

      {/* Bouton Ajouter serveur on verra pour le icons par defaut ou autre  */}
      <div className="server-item-wrapper">
        <div className="server-item server-add" onClick={handleAddServer}>
          <Plus size={24} strokeWidth={2.5} />
          <div className="server-tooltip">Créer un serveur</div>
        </div>
      </div>

      {/* Bouton rejoindre un serveur */}
      <div className="server-item-wrapper" onClick={() => setPopupIsOpen(true)}>
        <div className="server-item server-join">
          <ArrowBigRightDash size={24} strokeWidth={2.5} />
          <div className="server-tooltip">Rejoindre un serveur</div>
        </div>
      </div>

      {popupIsOpen && (
        <div className="PopUp" ref={popupRef}>
          <input
            type="text"
            value={joinServerCode}
            placeholder="code du serveur"
            onChange={(e) => setServerCode(e.target.value)}
          ></input>
          <button type="button" onClick={handleJoinServer}>
            Entrer
          </button>
        </div>
      )}
    </div>
  );
}
