import React, { useState, useRef, useEffect } from "react";
import { Hash, Send } from "lucide-react";
import { MOCK_DATA } from "./mockData";
import { ServerSidebar } from "./ServerSidebar";
import { ChannelSidebar } from "./ChannelSidebar";
import { useSocket } from "../../context/socketContext";

export default function ChatPage() {
  const [selectedServer, setSelectedServer] = useState(MOCK_DATA.servers[0]);
  const [selectedChannel, setSelectedChannel] = useState(
    MOCK_DATA.servers[0].channels[0],
  );
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const scrollRef = useRef(null);

  // Scroll automatique
  useEffect(() => {
    if (scrollRef.current)
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const newMsg = {
      id: Date.now(),
      author: MOCK_DATA.user.username,
      content: text,
    };
    setMessages([...messages, newMsg]);
    setText("");
  };

  return (
    <div className="flex h-screen bg-[#313338] text-white">
      <ServerSidebar
        servers={MOCK_DATA.servers}
        activeId={selectedServer.id}
        onSelect={setSelectedServer}
      />

      <ChannelSidebar
        server={selectedServer}
        activeChannelId={selectedChannel.id}
        onSelectChannel={setSelectedChannel}
        user={MOCK_DATA.user}
      />

      <main className="flex-1 flex flex-col">
        <header className="h-12 px-4 flex items-center shadow-sm border-b border-[#1E1F22] font-bold">
          <Hash className="text-gray-400 mr-2" /> {selectedChannel.name}
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m) => (
            <div key={m.id} className="group">
              <span className="font-bold mr-2 hover:underline cursor-pointer">
                {m.author}
              </span>
              <p className="text-gray-300">{m.content}</p>
            </div>
          ))}
        </div>

        <form onSubmit={sendMessage} className="p-4">
          <div className="bg-[#383A40] rounded-lg px-4 py-2 flex items-center">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="flex-1 bg-transparent outline-none"
              placeholder={`Envoyer dans #${selectedChannel.name}`}
            />
            <button type="submit">
              <Send size={20} className="text-gray-400" />
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
