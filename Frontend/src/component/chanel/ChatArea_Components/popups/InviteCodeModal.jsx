import { useState } from "react";
import { Copy, Check, X } from "lucide-react";
import "./InviteCodeModal.css";

export default function InviteCodeModal({ inviteCode, onClose }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Erreur lors de la copie:", err);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Code d'invitation du serveur</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-description">
            Partagez ce code avec vos amis pour les inviter à rejoindre ce
            serveur
          </p>

          <div className="invite-code-container">
            <code className="invite-code">{inviteCode}</code>
            <button
              className={`copy-btn ${copied ? "copied" : ""}`}
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <Check size={18} />
                  <span>Copié !</span>
                </>
              ) : (
                <>
                  <Copy size={18} />
                  <span>Copier</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
