// src/core/persone/constants — le persone del cliente (ADR136)

/** La pagina: menu utente, solo l'amministratore del cliente */
export const PERSONE_PATH = '/persone';

/** Il permesso dell'amministratore del cliente (auth-service, ADR136) */
export const PERMESSO_PERSONE = 'account.persone';

/** Come si chiamano i ruoli per il cliente (i codici restano quelli di auth-service) */
export const NOMI_RUOLI: Record<string, string> = {
  admin: 'Amministratore',
  operatore: 'Operatore',
  guest: 'Consultazione',
  addetto: 'Addetto',
};

/** Lunghezza della password proposta con "Genera" */
export const LUNGHEZZA_PASSWORD = 16;
