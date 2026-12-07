// src/core/guida/constants — la guida di app-frontend (ADR135)

/** La pagina della guida: /guida, /guida/<gruppo>/<capitolo> */
export const GUIDA_PATH = '/guida';

/** Il gruppo delle funzioni che non sono di un modulo */
export const GRUPPO_PIATTAFORMA = 'piattaforma';
export const NOME_PIATTAFORMA = 'La piattaforma';

/** La ricerca parte da 2 caratteri e mostra al massimo 32 risultati */
export const RICERCA_MINIMO = 2;
export const RICERCA_RISULTATI = 32;

/** Lunghezza dell'estratto di un risultato (caratteri) */
export const ESTRATTO = 128;

/** Prefisso degli identificativi dei titoli nel pannello (la pagina della guida non ne ha) */
export const PREFISSO_PANNELLO = 'aiuto-';
