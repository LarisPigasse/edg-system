// src/core/components/ui/Badge.tsx
import React from "react";
import { cn } from "../../../utils/";
import type { Misura, Tono } from '../../../types';

export type BadgeVariant = 'default' | Exclude<Tono, 'secondary'>;
export type BadgeSize = Extract<Misura, 'xs' | 'sm' | 'md'>;

// Mappa degli stati alle varianti - MANTENUTA la tua logica intelligente
const statusVariantMap: Record<string, BadgeVariant> = {
  attivo: "success",
  inattivo: "warning",
  eliminato: "danger",
  completato: "success",
  pendente: "warning",
  errore: "danger",
  nuovo: "info",
  // Aggiunte utili
  bozza: "default",
  pubblicato: "success",
  scaduto: "danger",
  in_elaborazione: "warning",
  approvato: "success",
  rifiutato: "danger",
};

interface BadgeProps {
  /** Contenuto del badge */
  children?: React.ReactNode;
  /** Testo alternativo al children */
  text?: string;
  /** Variante colore del badge */
  variant?: BadgeVariant;
  /** Dimensione del badge */
  size?: BadgeSize;
  /** Status automatico - viene mappato alla variante corrispondente */
  status?: string;
  /** Classi CSS aggiuntive */
  className?: string;
}

/**
 * Badge component ottimizzato per il theme system EDG.
 * Supporta auto-mapping da status testuali e integrazione completa con CSS custom properties.
 */
const Badge: React.FC<BadgeProps> = ({ children, text, variant, size = "xs", status, className }) => {
  // Contenuto: children ha priorità su text
  const content = children || text;

  // Risoluzione variante: status ha priorità su variant
  const resolvedVariant = status ? statusVariantMap[status.toLowerCase()] || "default" : variant || "default";

  // 🎨 Base classes consistenti con il vostro design system
  const baseClasses = "inline-flex items-center justify-center font-medium rounded-full transition-colors";

  // 📏 Size variants ottimizzate per readability
  const sizeClasses = {
    xs: "px-2 py-0.5 text-xs min-h-[20px]",
    sm: "px-2.5 py-0.5 text-sm min-h-[24px]",
    md: "px-3 py-1 text-sm min-h-[28px]",
  };

  // 🎨 Variant classes — superfici tenui dai token del tema.
  // Le varianti `dark:` non servono più: i token cambiano da soli col tema.
  const variantClasses = {
    // Stesso fondo e stesso bordo per tutte: a portare il significato è il testo.
    primary: 'border border-surface-border bg-surface-2 text-text-link',
    success: 'border border-surface-border bg-surface-2 text-text-success',
    warning: 'border border-surface-border bg-surface-2 text-text-warning',
    danger: 'border border-surface-border bg-surface-2 text-text-danger',
    info: 'border border-surface-border bg-surface-2 text-text-info',
    default: 'border border-surface-border bg-surface-2 text-text-secondary',
  };

  // 🔧 Computed final className
  const badgeClasses = cn(baseClasses, sizeClasses[size], variantClasses[resolvedVariant], className);

  // 🎯 Render con semantic HTML
  return (
    <span className={badgeClasses} role="status" aria-label={typeof content === "string" ? content : undefined}>
      {content}
    </span>
  );
};

// Export con types per uso esterno

export default Badge;
