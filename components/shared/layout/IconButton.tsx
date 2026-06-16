import type { ButtonHTMLAttributes } from "react";
import { Button } from "@/components/ui/Button";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: string;
  filled?: boolean;
  label?: string;
}

export function IconButton({
  icon,
  filled = false,
  label,
  className = "",
  ...props
}: IconButtonProps) {
  return (
    <Button
      aria-label={label ?? icon}
      className={`inline-flex items-center justify-center p-sm rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-primary transition-colors ${className}`}
      type="button"
      {...props}
    >
      <span
        className={`material-symbols-outlined text-[22px] ${filled ? "material-symbols-filled" : ""}`}
      >
        {icon}
      </span>
    </Button>
  );
}
