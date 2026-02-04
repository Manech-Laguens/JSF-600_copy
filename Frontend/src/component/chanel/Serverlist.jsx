import { Hash, Plus } from "lucide-react";
import "./ServerList.css";
import { useChrono } from "../../hooks/chronoHook";
import { fetcher } from "../../lib/axios";

export default function ServerList({
  servers,
  selectedServer,
  onServerChange,
}) {
  // const [nameServer, setNameSever] = useState("");

  async function handleAddServer(e) {
    e.preventDefault();
    const data = {
      nameServer: "test",
      description: "ONlyFAN",
    };
    await fetcher({ url: "/servers", method: "POST", data });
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

      {/* Liste des serveurs  la lisaion */}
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
        </div>
      ))}

      {/* Bouton Ajouter serveur on verra pour le icons par defaut ou autre  */}
      <div className="server-item-wrapper">
        <div className="server-item server-add" onClick={handleAddServer}>
          <Plus size={24} strokeWidth={2.5} />
        </div>
      </div>
    </div>
  );
}
