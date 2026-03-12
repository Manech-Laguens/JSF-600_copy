import { useState, useEffect } from "react";
import ServerList from "./Serverlist";
import ChannelList from "./Channellist";
import ChatArea from "./Chatarea";
import MemberList from "./Memberlist";
import "./ChatPage.css";
import { Socket } from "socket.io-client";
import { useSocket } from "../../context/socketContext";
import { fetcher } from "../../lib/axios";

export default function ChatPage() {
  // par defaut on met l utilisateur sur le Server1
  const [selectedServer, setSelectedServer] = useState("");
  const [selectedChannel, setSelectedChannel] = useState(null);
  // a supprimer un fois la connexion faite
  const [servers, setServers] = useState([]);
  const [channels, setChannels] = useState([]);
  //"###############################################

  const [currentUserStatus, setCurrentUserStatus] = useState("online");
  const {
    idChannel,
    setIdChannel,
    setIdServer,
    pseudo,
    setPseudo,
    setIdUser,
    setAvatar,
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

  // Dans ChatPage.jsx
  // placement par defaut dans le serveur 0 channel 1
  useEffect(() => {
    const fetchServers = async () => {
      try {
        const response = await fetcher({ url: "/servers", method: "GET" });
        setServers(response.data);

        if (response.data.length > 0 && !selectedServer) {
          handleServerChange(response.data[0]._id);
        }
      } catch (err) {
        console.error("Erreur chargement serveurs:", err);
      }
    };
    fetchServers();
  }, []);

  useEffect(() => {
    async function infoUser() {
      const response = await fetcher({ url: "/me", method: "GET" });
      setPseudo(response.data.username);
      console.log("L'utilisateur à le pseudo : ", response.data.username);
      setIdUser(response.data._id);
      setAvatar(response.data.avatar);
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
        selectedServer={selectedServer}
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
