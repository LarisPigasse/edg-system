// src/features/sistema/components/module-admin/types.ts
import type React from 'react';

interface GestioneBase {
  id: string;
  label: string;
  /** Una riga per la sezione Gestione della scheda del modulo */
  description: string;
  icon: React.ReactNode;
}

/** Una gestione in una finestra sopra il catalogo (es. i tipi di fornitore di Vigilo) */
export interface ModuleAdminPanelDef extends GestioneBase {
  Panel: React.FC<{ isOpen: boolean; onClose: () => void }>;
  href?: never;
}

/** Una pagina a sé, a cui il catalogo porta (es. la libreria di Vigilo, ADR117 fase 7) */
export interface ModuleAdminLinkDef extends GestioneBase {
  href: string;
  Panel?: never;
}

/** Una gestione propria di un modulo, aperta dal catalogo dei moduli (solo root) */
export type ModuleAdminDef = ModuleAdminPanelDef | ModuleAdminLinkDef;
