import { useEffect, useRef } from "react";
import "./Popup.css";

export default function Popup({ isOpen, onClose, children, title }) {
  const popupRef = useRef(null);

  // si clic est hors popup
  useEffect(() => {
    function handleClickOutside(e) {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  // touche escape
  useEffect(() => {
    function handleEscape(e) {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  // Ne rien afficher si le popup est fermé
  if (!isOpen) return null;

  return (
    <>
      <div className="popup-overlay" onClick={onClose}></div>
      <div className="popup" ref={popupRef}>
        {title && <h3 className="popup-title">{title}</h3>}
        <div className="popup-body">{children}</div>
      </div>
    </>
  );
}
