import logo from "@/assets/rockscart-logo.png";
import icon from "@/assets/rockscart-icon.png";

export function Logo({
  variant = "full",
  className = "",
}: {
  variant?: "full" | "icon";
  className?: string;
}) {
  return (
    <img
      src={variant === "full" ? logo : icon}
      alt="RocksCart"
      className={`select-none object-contain ${className}`}
      draggable={false}
    />
  );
}
