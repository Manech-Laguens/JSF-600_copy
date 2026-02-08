import { useState, useRef, useEffect } from "react";
import { MicIcon, Paperclip, Smile, X } from "lucide-react";
import "./MessageInput.css";
import { useSocket } from "../../context/socketContext";

//comme son nom l indique , ici il y a l'envoie du message par l utilisateur.
// message envoyé par post au serveur.
// la mise a jour de ce message dans le champ est dans chatarea en websocket

export default function MessageInput({
  channelName,
  selectedChannel,
  onSendMessage,
}) {
  const { socket, isTyping, setIstyping, pseudo } = useSocket();
  const [messageUser, setMessageUser] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const recordingIntervalRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const mediaRecorderRef = useRef(null); //stockage MediaRecorder
  const audioChunksRef = useRef([]); /// donnée son stoker

  useEffect(() => {
    if (isRecording) {
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (recordingIntervalRef.current)
        clearInterval(recordingIntervalRef.current);
      setRecordingTime(0);
    }
    return () => {
      if (recordingIntervalRef.current)
        clearInterval(recordingIntervalRef.current);
    };
  }, [isRecording]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (messageUser.trim()) {
      // on renvoie a la page chatarea le message
      onSendMessage({
        content: messageUser,
        type: "text",
      });
      setMessageUser("");
      setIstyping(false);
      socket?.emit("user_typing", { userName: "user", isTyping: false });
    }
  };
  // pour le istyping
  const handleInputChange = (e) => {
    const textValue = e.target.value;
    setMessageUser(textValue);

    if (!socket) return;

    if (!isTyping && textValue.length > 0) {
      setIstyping(true);
      socket.emit("user_typing", {
        userName: pseudo,
        channelId: selectedChannel,
        isTyping: true,
      });
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      setIstyping(false);
      socket.emit("user_typing", {
        userName: pseudo,
        isTyping: false,
        channelId: selectedChannel,
      });
    }, 5000);

    if (textValue.length === 0) {
      setIstyping(false);
      socket.emit("user_typing", {
        userName: pseudo,
        isTyping: false,
        channelId: selectedChannel,
      });
    }
  };
  // permet l'enregistement audio avec le package du navivateur
  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Erreur micro:", err);
      alert("Impossible d'accéder au micro.");
    }
  };

  const handleStopRecording = () => {
    if (!mediaRecorderRef.current) return;

    mediaRecorderRef.current.onstop = () => {
      const audioBlob = new Blob(audioChunksRef.current, {
        type: "audio/webm",
      });
      const audioUrl = URL.createObjectURL(audioBlob);

      onSendMessage({
        content: audioUrl,
        type: "audio",
        duration: formatTime(recordingTime),
        file: audioBlob,
      });

      //arret du micro
      mediaRecorderRef.current.stream
        .getTracks()
        .forEach((track) => track.stop());
    };

    // arret enregistrement
    mediaRecorderRef.current.stop();
    setIsRecording(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="message-input-container">
      {isRecording ? (
        <div className="recording-controls">
          <div className="recording-info">
            <span className="recording-text">Enregistrement...</span>
            <span className="recording-time">{formatTime(recordingTime)}</span>
          </div>
          <div className="recording-actions">
            <button
              onClick={() => setIsRecording(false)}
              className="recording-cancel"
            >
              <X size={18} />
            </button>
            <button onClick={handleStopRecording} className="recording-send">
              Envoyer
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="message-input-form">
          <input
            type="text"
            value={messageUser}
            onChange={handleInputChange}
            placeholder={`Message #${channelName}`}
            className="message-input"
          />
          <div className="message-actions">
            {/*
            <button
              type="button"
              onClick={handleStartRecording}
              className="action-btn"
            >
              <MicIcon size={20} />
            </button>
            <button type="button" className="action-btn">
              <Paperclip size={20} />
            </button>
             
            <button type="button" className="action-btn">
              <Smile size={20} />
            </button>
            */}
          </div>
        </form>
      )}
    </div>
  );
}
