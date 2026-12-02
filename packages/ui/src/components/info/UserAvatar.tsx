// src/core/components/atomic/UserAvatar.tsx
import React from "react";
import type { Misura, Tono } from '../../types';

interface UserAvatarProps {
  initials: string;
  size?: Extract<Misura, 'sm' | 'md' | 'lg'>;
  onClick?: () => void;
  className?: string;
  variant?: Exclude<Tono, 'info'>;
}

const UserAvatar: React.FC<UserAvatarProps> = ({ initials, size = "md", onClick, className = "", variant = "primary" }) => {
  // Size mapping
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-sm",
    lg: "w-10 h-10 text-base",
  };

  // Variant colors (stile Trello)
  const variantClasses = {
    primary: "bg-action-primary text-white",
    secondary: "bg-action-info text-white",
    success: "bg-action-success text-white",
    warning: "bg-action-warning text-white",
    danger: "bg-action-danger text-white",
  };

  // Interaction classes
  const interactionClasses = onClick
    ? "cursor-pointer hover:scale-105 hover:shadow-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-action-primary focus:ring-offset-2"
    : "";

  return (
    <div
      className={`
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${interactionClasses}
        rounded-full flex items-center justify-center font-semibold
        select-none shadow-sm
        ${className}
      `}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
      title={onClick ? "Menu utente" : undefined}
      aria-label={onClick ? "Apri menu utente" : `Avatar ${initials}`}
    >
      {initials.toUpperCase()}
    </div>
  );
};

export default UserAvatar;
