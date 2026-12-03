// src/core/attivita/constants/index.ts — attività del proprio spazio (ADR133)
import type { BadgeVariant } from '@edg/ui';

import type { FiltriAttivita, Periodo, TipoAttivita } from '../types';

/** Pagina della piattaforma, nel menu utente */
export const ATTIVITA_PATH = '/attivita';

/** Permesso che apre la pagina (ruolo admin del cliente) */
export const PERMESSO_ATTIVITA = 'account.attivita';

/** Voci per pagina; "Mostra altre" ne aggiunge altrettante */
export const RIGHE_ATTIVITA = 32;
/** Righe per lettura nelle esportazioni (il massimo di log-service) */
export const RIGHE_ESPORTAZIONE = 1024;
/** Attesa dopo l'ultimo tasto prima di cercare (ms) */
export const ATTESA_RICERCA_MS = 512;

export const TIPO_ATTIVITA: Record<TipoAttivita, { testo: string; variante: BadgeVariant }> = {
  modifiche: { testo: 'Modifica', variante: 'info' },
  accessi: { testo: 'Accesso', variante: 'default' },
  assistenza: { testo: 'Assistenza EDG', variante: 'warning' },
};

export const FILTRI_TIPO: { value: FiltriAttivita['tipo']; label: string }[] = [
  { value: 'tutte', label: 'Tutte' },
  { value: 'modifiche', label: 'Modifiche' },
  { value: 'accessi', label: 'Accessi' },
  { value: 'assistenza', label: 'Assistenza EDG' },
];

export const PERIODI: { value: Periodo; label: string }[] = [
  { value: 'tutto', label: 'Tutto' },
  { value: 'oggi', label: 'Oggi' },
  { value: 'settimana', label: 'Ultima settimana' },
  { value: 'mese', label: 'Ultimo mese' },
  { value: 'anno', label: "Quest'anno" },
];

export const FILTRI_INIZIALI: FiltriAttivita = { tipo: 'tutte', periodo: 'tutto', cerca: '' };

/** Nel filtro delle persone: tutte */
export const TUTTE_LE_PERSONE = '__tutte__';

/** Nel filtro dei moduli: tutti */
export const TUTTI_I_MODULI = '__tutti__';
/** Le attività fuori dai moduli (ingressi, uscite, account, assistenza), come le chiama log-service */
export const PIATTAFORMA = 'piattaforma';
