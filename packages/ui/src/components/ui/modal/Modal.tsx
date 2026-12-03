// src/core/components/ui/Modal.tsx
import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { fuocoSenzaTastiera, iconMap, keepOpenOnSafeEscape, keepOpenOnSafeInteraction } from '../../../utils';

import { cn } from '../../../utils/';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl' | 'full';

interface ModalProps {
  /** Stato aperto/chiuso del modal */
  isOpen: boolean;
  /** Callback per chiusura modal */
  onClose: () => void;
  /** Titolo del modal */
  title?: string;
  /** Descrizione sotto il titolo */
  description?: string;
  /** Nota piccola sotto la descrizione, nell'intestazione (es. come si leggono i dati) */
  note?: React.ReactNode;
  /** Contenuto principale del modal */
  children: React.ReactNode;
  /** Dimensione del modal */
  size?: ModalSize;
  /** Nasconde il pulsante X di chiusura */
  hideCloseButton?: boolean;
  /** Previene chiusura con ESC o click backdrop */
  preventClose?: boolean;
  /** Footer personalizzato */
  footer?: React.ReactNode;
  /** Classi CSS aggiuntive per il contenuto */
  className?: string;
  /** Classi CSS aggiuntive per l'overlay */
  overlayClassName?: string;
  /** Classi CSS aggiuntive per il titolo — sostituiscono lo stile di default (es. per un colore di risalto come text-text-title) */
  titleClassName?: string;
}

/**
 * Modal component con Radix UI integrato nel theme system EDG.
 * Usa classi Tailwind e CSS custom properties per consistency completa.
 */
const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  note,
  children,
  size = 'md',
  hideCloseButton = false,
  preventClose = false,
  footer,
  className,
  overlayClassName,
  titleClassName,
}) => {
  // 📏 Size variants per il modal
  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-xl',
    xl: 'max-w-2xl',
    xxl: 'max-w-4xl',
    // Editor a griglia larga (es. permessi dei ruoli: tre gruppi per riga)
    xxxl: 'max-w-6xl',
    full: 'max-w-[95vw] max-h-[95vh]',
  };
  // 🎨 Classes per overlay/backdrop - USA IL NOSTRO THEME SYSTEM
  const overlayClasses = cn(
    'fixed inset-0 z-50 bg-black/50 backdrop-blur-sm',
    'data-[state=open]:animate-in data-[state=open]:fade-in-0',
    'duration-200',
    overlayClassName
  );

  const contentClasses = cn(
    'fixed left-[50%] top-[50%] z-50 translate-x-[-50%] translate-y-[-50%]',
    'w-full',
    'max-h-[90vh] overflow-hidden',
    // dopo l'altezza massima comune: 'full' la porta a 95vh
    sizeClasses[size],
    'data-[state=open]:animate-in',
    'data-[state=open]:fade-in-0',
    'data-[state=open]:zoom-in-95',
    'data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]',
    'duration-200',
    className
  );

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={() => {
        if (!preventClose) onClose();
      }}
      modal={false}
    >
      {/* Overlay/Backdrop */}
      <Dialog.Portal>
        <Dialog.Overlay className={overlayClasses} />

        {/* Modal Content - USA TAILWIND */}
        <Dialog.Content
          className={cn(contentClasses, 'bg-bg-modal border border-border-default rounded-xl shadow-xl flex flex-col')}
          onCloseAutoFocus={e => e.preventDefault()}
          // sul telefono niente tastiera all'apertura (utils/fuoco)
          onOpenAutoFocus={fuocoSenzaTastiera}
          onEscapeKeyDown={preventClose ? e => e.preventDefault() : keepOpenOnSafeEscape}
          onInteractOutside={e => {
            if (preventClose) {
              e.preventDefault();
              return;
            }
            // Non chiudere se l'interazione (click O spostamento del focus) avviene dentro:
            // - un dropdown/popover Radix (data-radix-popper-content-wrapper)
            // - un portale custom del template (data-modal-safe-portal, es. DatePicker/TimePicker)
            // - un ALTRO dialog aperto (es. un modale figlio come "Aggiungi documento" aperto
            //   sopra questo) — necessario perché due <Modal> "fratelli" nell'albero React
            //   non si riconoscono automaticamente a vicenda come annidati
            // La regola è condivisa con Sheet (utils/safePortal).
            keepOpenOnSafeInteraction(e);
          }}
        >
          {/* Header */}
          {(title || !hideCloseButton) && (
            <div className='bg-bg-modal flex items-center justify-between p-6 border-b border-border-default shrink-0'>
              <div className='flex-1 min-w-0'>
                {title && (
                  <Dialog.Title asChild>
                    <h2 className={titleClassName ?? 'text-text-primary text-lg font-semibold'}>{title}</h2>
                  </Dialog.Title>
                )}
                {description && (
                  <Dialog.Description asChild>
                    <p className='text-text-secondary mt-1 text-sm'>{description}</p>
                  </Dialog.Description>
                )}
                {note && <p className='text-text-secondary mt-1 text-xs'>{note}</p>}
              </div>

              {/* Close Button */}
              {!hideCloseButton && (
                <Dialog.Close asChild>
                  <button
                    onClick={onClose}
                    className='ml-4 p-2 rounded-lg hover:bg-bg-hover transition-colors shrink-0'
                    aria-label='Chiudi modal'
                  >
                    <iconMap.close className='w-5 h-5 text-text-secondary' />
                  </button>
                </Dialog.Close>
              )}
            </div>
          )}

          {/* Content */}
          <div className='bg-bg-modal flex-1 overflow-y-auto p-6'>{children}</div>

          {/* Footer */}
          {footer && <div className='bg-bg-modal border-t border-border-default p-6 shrink-0'>{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default Modal;
