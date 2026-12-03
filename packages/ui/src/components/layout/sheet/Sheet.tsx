// src/core/components/ui/sheet/Sheet.tsx
import React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

import { cn, fuocoSenzaTastiera, keepOpenOnSafeEscape, keepOpenOnSafeInteraction } from "../../../utils";

export type SheetSide = "top" | "bottom" | "left" | "right";

/**
 * Larghezza dei pannelli laterali (left/right): da 640 px in su la larghezza
 * massima, sotto tutta la finestra. Senza size il pannello resta com'era
 * (3/4 della finestra, al massimo sm). Scala propria, come quella di Modal.
 */
export type SheetSize = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

const LARGHEZZE: Record<SheetSize, string> = {
  sm: "w-full sm:max-w-sm",
  md: "w-full sm:max-w-md",
  lg: "w-full sm:max-w-lg",
  xl: "w-full sm:max-w-xl",
  "2xl": "w-full sm:max-w-2xl",
  "3xl": "w-full sm:max-w-3xl",
};

interface SheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  side?: SheetSide;
  /** Larghezza dei pannelli laterali (vedi SheetSize) */
  size?: SheetSize;
  title?: string;
  description?: string;
  footer?: React.ReactNode;
  className?: string;
}

export const Sheet: React.FC<SheetProps> = ({
  isOpen,
  onOpenChange,
  children,
  side = "right",
  size,
  title,
  description,
  footer,
  className,
}) => {
  // da dove entra e dove esce (tw-animate-css)
  const larghezza = size ? LARGHEZZE[size] : "w-3/4 sm:max-w-sm";
  const sideConfig: Record<SheetSide, string> = {
    top: "inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
    bottom: "inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
    left: cn("inset-y-0 left-0 h-full border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left", larghezza),
    right: cn("inset-y-0 right-0 h-full border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right", larghezza),
  };

  // Entra in 512ms con una decelerazione morbida, esce più rapido in 256ms
  // accelerando; lo sfondo sfuma con gli stessi tempi.
  const tempi =
    "data-[state=open]:duration-512 data-[state=open]:ease-[cubic-bezier(0.32,0.72,0,1)] data-[state=closed]:duration-256 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:animate-none";

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className={cn(
            "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            tempi
          )}
        />
        <Dialog.Content
          className={cn(
            "fixed z-50 gap-4 bg-bg-modal shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out",
            tempi,
            sideConfig[side],
            className
          )}
          // il calendario di DatePicker (e TimePicker, i popper Radix) non chiude lo Sheet (utils/safePortal)
          onInteractOutside={keepOpenOnSafeInteraction}
          onEscapeKeyDown={keepOpenOnSafeEscape}
          // sul telefono niente tastiera all'apertura (utils/fuoco)
          onOpenAutoFocus={fuocoSenzaTastiera}
        >
          <div className="bg-bg-modal h-full flex flex-col">
            {/* Header */}
            {(title || description) && (
              <div className="flex flex-col space-y-1.5 text-center sm:text-left p-6 border-b border-border-default">
                {title && (
                  <Dialog.Title asChild>
                    <h2 className="text-text-primary font-semibold">
                      {title}
                    </h2>
                  </Dialog.Title>
                )}
                {description && (
                  <Dialog.Description asChild>
                    <p className="text-text-secondary text-sm">
                      {description}
                    </p>
                  </Dialog.Description>
                )}
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">{children}</div>

            {/* Footer */}
            {footer && (
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end p-6 border-t border-border-default">
                {footer}
              </div>
            )}

            <Dialog.Close className="absolute right-4 top-4 pointer-coarse:right-0.5 pointer-coarse:top-0.5 pointer-coarse:p-3.5 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary">
              <X className="h-4 w-4 text-text-secondary" />
              <span className="sr-only">Close</span>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default Sheet;
