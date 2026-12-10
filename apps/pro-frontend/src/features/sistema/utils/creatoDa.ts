// src/features/sistema/utils/creatoDa.ts
//
// Chi ha creato un account, per la colonna "Creato da" di Account e il PDF:
// il nome del creatore e da dove (EDG se è del tenant di sistema, altrimenti
// l'amministratore del cliente da Persone e accessi), più la data.
import type { Account } from '../types';

export interface CreatoDa {
  /** Nome e cognome del creatore, o la sua email; "account eliminato" se non c'è più */
  chi: string;
  /** 'EDG' o 'dal cliente'; vuoto se il creatore è stato eliminato */
  dove: string;
}

const DATA = new Intl.DateTimeFormat('it-IT', { dateStyle: 'short' });

/** La data di creazione, breve (09/12/26) */
export const dataCreazione = (a: Account): string => DATA.format(new Date(a.createdAt));

/** null = non registrato (account del seed o creati prima che si registrasse) */
export const creatoDa = (a: Account): CreatoDa | null => {
  if (a.createdByAccountId == null) return null;
  const c = a.creatoDa;
  if (!c) return { chi: 'account eliminato', dove: '' };
  return {
    chi: [c.firstName, c.lastName].filter(Boolean).join(' ') || c.email,
    dove: c.tenant?.isSystem ? 'EDG' : 'dal cliente',
  };
};

/** In una riga, per il PDF: "Demo Admin (dal cliente, 09/12/26)", o solo la data se non registrato */
export const creatoDaTesto = (a: Account): string => {
  const c = creatoDa(a);
  if (!c) return dataCreazione(a);
  return `${c.chi} (${[c.dove, dataCreazione(a)].filter(Boolean).join(', ')})`;
};
