import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { fetcher } from "../lib/axios";
// context pour la gestion des divers websocket avec la connexion, deconnexion,le channel connecté, le status,
// le is tapping , ect...

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isInChannel, setIsInChannel] = useState(false);
  const [isTyping, setIstyping] = useState(false);
  const [isStatus, setIsStatus] = useState("En ligne");

  useEffect(() => {
    const newSocket = io("http://localhost:3000", {
      transports: ["websocket"],
    });

    newSocket.on("connect", () => {
      console.log("Connecté au serveur en websocket depuis context");
      setIsConnected(true);
    });

    // a la fermetude de la page on deconnecte
    newSocket.on("disconnect", () => {
      console.log("Déconnecté du serveur ");
      setIsConnected(false);
    });

    setSocket(newSocket);

    // On ferme la connexion proprement si on quitte l'app
    return () => newSocket.close();
  }, []);

  // Useffect spécial pour le statut de l utilisateur

  useEffect(() => {
    // check qu'on est connecté avant
    if (socket && isConnected) {
      console.log("Status de l utilisateur envoyé au serveur :", isStatus);

      socket.emit("update_user_status", {
        status: isStatus,
      });
    }
  }, [isStatus, socket, isConnected]);

  // ici on communique à l'enfant dans le contest les infos du websocket context
  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        isInChannel,
        setIsInChannel,
        isTyping,
        setIstyping,
        isStatus,
        setIsStatus,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
