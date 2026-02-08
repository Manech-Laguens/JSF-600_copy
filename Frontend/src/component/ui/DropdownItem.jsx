export default function DropdownItem({
  icon: Icon,
  text,
  onClick,
  danger = false,
  className = "",
}) {
  return (
    <button
      className={`dropdown-item ${danger ? "dropdown-item-danger" : ""} ${className}`}
      onClick={onClick}
    >
      {Icon && <Icon size={16} />}
      <span>{text}</span>
    </button>
  );
}
