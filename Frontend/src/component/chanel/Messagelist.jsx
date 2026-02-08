import { useRef, useEffect } from "react";
import Message from "./Message";
import "./MessageList.css";
import { useChrono } from "../../hooks/chronoHook";

export default function MessageList({
  messages = [],
  onDeleteMessage,
  currentUserId,
  getUserRole,
}) {
  const messagesEndRef = useRef(null);

  // Auto-scroll vers le bas lors de nouveaux messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getAuthorId = (msg) => {
    if (!msg) return null;
    return msg.author?._id || msg.authorId?._id || msg.authorId;
  };

  return (
    <div className="message-list">
      {messages.map((message, index) => {
        const prevMessage = index > 0 ? messages[index - 1] : null;
        const isDifferentAuthor =
          getAuthorId(prevMessage) !== getAuthorId(message);
        const isTimeElapsed = prevMessage
          ? new Date(message.createdAt) - new Date(prevMessage.createdAt) >
            300000
          : true;

        const showAvatar = !prevMessage || isDifferentAuthor || isTimeElapsed;

        return (
          <Message
            key={message._id || index}
            message={message}
            showAvatar={showAvatar}
            onDeleteMessage={onDeleteMessage}
            currentUserId={currentUserId}
            getUserRole={getUserRole}
          />
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}
