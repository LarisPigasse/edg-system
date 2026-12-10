// src/features/sistema/constants/situazioneModulo.ts — situazione di un modulo presso i clienti
import type { SelectOption } from '@edg/ui';

import type { EventoPromemoria, TipoAttivazione } from '../types/situazioneModulo';

export const TIPI_ATTIVAZIONE: Record<TipoAttivazione, { label: string; variant: 'info' | 'success' | 'default' | 'warning' | 'danger' }> = {
  prova: { label: 'Prova', variant: 'info' },
  abbonamento: { label: 'Abbonamento', variant: 'success' },
  'senza-scadenza': { label: 'Senza scadenza', variant: 'default' },
  sospeso: { label: 'Sospeso', variant: 'warning' },
  scaduto: { label: 'Scaduto', variant: 'danger' },
};

/** Sotto questi giorni la scadenza è in arancio e in rosso */
export const GIORNI_ATTENZIONE = 32;
export const GIORNI_URGENTE = 8;

/** Filtro "in scadenza entro" (giorni) */
export const ENTRO_OPZIONI: SelectOption[] = [
  { value: '', label: 'Qualunque scadenza' },
  ...[8, 32, 128].map(g => ({ value: String(g), label: `Entro ${g} giorni` })),
];

export const EVENTI_PROMEMORIA: Record<EventoPromemoria, string> = {
  fine: 'Fine del periodo',
  scaduto: 'Periodo finito',
  eliminazione: 'Dati in eliminazione',
};
