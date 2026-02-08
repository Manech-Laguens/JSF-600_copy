import { useState, useEffect } from "react";
import ServerList from "./Serverlist";
import ChannelList from "./Channellist";
import ChatArea from "./Chatarea";
import MemberList from "./Memberlist";
import "./ChatPage.css";
import { Socket } from "socket.io-client";
import { useSocket } from "../../context/socketContext";
import { fetcher } from "../../lib/axios";

//  demo pour l'exemple
const MOCK_SERVERS = [
  { id: 1, name: "Gaming Squad", icon: "🎮" },
  { id: 2, name: "Dev Team", icon: "💻" },
  { id: 3, name: "Amis", icon: "🎉" },
];

const MOCK_CHANNELS = {
  1: [
    { id: 1, name: "général", serverId: 1 },
    { id: 2, name: "jeux-vidéo", serverId: 1 },
    { id: 3, name: "memes", serverId: 1 },
  ],
  2: [
    { id: 4, name: "dev-général", serverId: 2 },
    { id: 5, name: "code-review", serverId: 2 },
    { id: 6, name: "bugs", serverId: 2 },
  ],
  3: [
    { id: 7, name: "discussion", serverId: 3 },
    { id: 8, name: "photos", serverId: 3 },
  ],
};

const MOCK_USERS = [
  { id: 1, username: "Alice", avatar: "", status: "online" },
  { id: 2, username: "Bob", avatar: "", status: "online" },
  { id: 3, username: "Charlie", avatar: "", status: "idle" },
  { id: 4, username: "David", avatar: "", status: "dnd" },
  { id: 5, username: "Emma", avatar: "", status: "offline" },
];

export default function ChatPage() {
  // par defaut on met l utilisateur sur le Server1
  const [selectedServer, setSelectedServer] = useState("");
  const [selectedChannel, setSelectedChannel] = useState(null);
  // a supprimer un fois la connexion faite
  const [servers, setServers] = useState(MOCK_SERVERS);
  const [channels, setChannels] = useState([]);
  const [users, setUsers] = useState(MOCK_USERS);
  //"###############################################

  const [currentUserStatus, setCurrentUserStatus] = useState("online");
  const {
    idChannel,
    setIdChannel,
    setIdServer,
    pseudo,
    setPseudo,
    setIdUser,
    serverList,
  } = useSocket();
  //#####################################################################################

  // Charger les channels quand le serveur change
  useEffect(() => {
    if (!selectedServer) return;

    async function fetcherchannels() {
      try {
        const response = await fetcher({
          url: `/servers/${selectedServer}/channels`,
          method: "GET",
        });

        const data = response.data;
        setChannels(data);

        if (data) {
          const firstChannelId = data[0]._id;
          setIdChannel(firstChannelId);
          setSelectedChannel(firstChannelId);
        }
      } catch (err) {
        console.error("Erreur au chargement des channels");
      }
    }

    fetcherchannels();
  }, [selectedServer]);

  useEffect(() => {
    async function infoUser() {
      const response = await fetcher({ url: "/me", method: "GET" });
      setPseudo(response.data.username);
      console.log("L'utilisateur à le pseudo : ", response.data.username);
    }
    infoUser();
  }, []);

  const handleServerChange = (serverId) => {
    setSelectedServer(serverId);
    setIdServer(serverId); // envoie pour le websocker l'info du sever dans lequele est le user
  };

  const handleChannelChange = (channelId) => {
    setSelectedChannel(channelId);
    setIdChannel(channelId); // envoie pour le websocker de l info du channel dans lequel est le user
  };

  const handleStatusChange = (newStatus) => {
    setCurrentUserStatus(newStatus);
  };

  const currentChannels = Array.isArray(channels) ? channels : [];
  const currentServerName =
    servers.find((s) => (s._id || s.id) === selectedServer)?.name || "Serveur";
  const currentChannel = currentChannels.find((c) => c._id === selectedChannel);

  return (
    <div className="chat-page">
      <ServerList
        // doublon mais a concserver pour la suite
        servers={servers}
        selectedServer={selectedServer}
        onServerChange={handleServerChange}
      />

      <ChannelList
        // doublon mais a concserver pour la suite
        serverName={currentServerName}
        channels={currentChannels}
        selectedChannel={selectedChannel}
        onChannelChange={handleChannelChange}
        currentUserStatus={currentUserStatus}
        onStatusChange={handleStatusChange}
      />

      <ChatArea
        channel={currentChannel}
        selectedChannel={selectedChannel}
        selectedServer={selectedServer}
      />

      <MemberList selectedServer={selectedServer} />
    </div>
  );
}
