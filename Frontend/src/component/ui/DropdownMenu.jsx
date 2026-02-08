import { useEffect, useRef } from "react";

export default function DropdownMenu({
  trigger,
  children,
  isOpen,
  onToggle,
  onClose,
  position = "bottom-right",
  className = "",
}) {
  const dropdownRef = useRef(null);

  // Fermer le dropdown quand on clique ailleurs
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose?.();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Position du menu déroulant
  const positionClasses = {
    "bottom-right": "top-full right-0",
    "bottom-left": "top-full left-0",
    "top-right": "bottom-full right-0",
    "top-left": "bottom-full left-0",
  };

  return (
    <div className={`dropdown-menu-container ${className}`} ref={dropdownRef}>
      {/* Bouton déclencheur */}
      <div onClick={() => onToggle(!isOpen)}>{trigger}</div>

      {/* Menu déroulant */}
      {isOpen && (
        <div className={`dropdown-menu ${positionClasses[position]}`}>
          {children}
        </div>
      )}
    </div>
  );
}
