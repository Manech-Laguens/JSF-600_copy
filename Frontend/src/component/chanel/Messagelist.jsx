import { useRef, useEffect } from "react";
import Message from "./Message";
import "./MessageList.css";
import { useChrono } from "../../hooks/chronoHook";

export default function MessageList({ messages = [] }) {
  const messagesEndRef = useRef(null);

  // Auto-scroll vers le bas lors de nouveaux messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="message-list">
      {messages.map((message, index) => {
        const prevMessage = index > 0 ? messages[index - 1] : null;
        const showAvatar =
          !prevMessage ||
          prevMessage.userId !== message.userId ||
          new Date(message.date) - new Date(prevMessage.date) > 300000; // 5 min

        return (
          <Message key={message.id} message={message} showAvatar={showAvatar} />
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}
