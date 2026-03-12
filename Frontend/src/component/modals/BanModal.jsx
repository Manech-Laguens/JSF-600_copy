import React from "react";

const BanModal = ({
  isOpen,
  onClose,
  user,
  duration,
  setDuration,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>Bannir temporairement : {user?.username}</h3>
        <p>Durée en minutes : </p>

        <input
          type="number"
          className="ban-input"
          value={duration}
          onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
          min="1"
          autoFocus
        />

        <div className="modal-actions">
          <button onClick={onClose}>Annuler</button>
          <button
            className="confirm-ban-btn"
            onClick={() => user && onConfirm(user.id)}
          >
            Confirmer le Ban
          </button>
        </div>
      </div>
    </div>
  );
};

const BanModalTotal = ({ isOpen, onClose, user, setDuration, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>Ban Permanent : {user?.username}</h3>
        <p>Attention cette action est irréversible!</p>

        <div className="modal-actions">
          <button onClick={onClose}>Annuler</button>
          <button
            className="confirm-ban-btn"
            onClick={() => user && onConfirm(user.id)}
          >
            Confirmer le Ban
          </button>
        </div>
      </div>
    </div>
  );
};

export { BanModal, BanModalTotal };
