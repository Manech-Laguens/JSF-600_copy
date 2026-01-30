import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

// context pour la gestion des divers websocket avec la connexion, deconnexion,le channel connecté, le status,
// le is tapping , ect...

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isInChannel, setIsInChannel] = useState(false);
  const [isTyping, setIStyping] = useState(false);
  const [isStatus, setIsStatus] = useState(false);

  useEffect(() => {
    const newSocket = io("http://localhost:3000", {
      transports: ["websocket"],
    });

    newSocket.on("connect", () => {
      console.log("Connecté au serveur en websocket 1er");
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

  // ici on communique à l'enfant dans le contest les infos du websocket context
  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        isInChannel,
        setIsInChannel,
        isTyping,
        setIStyping,
        isStatus,
        setIsStatus,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
