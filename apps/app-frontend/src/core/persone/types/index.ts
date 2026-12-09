// src/core/persone/types — le persone del cliente (ADR136)

/** Un account del tenant, come lo dà auth-service (/auth/persone) */
export interface Persona {
  uuid: string;
  nome: string | null;
  cognome: string | null;
  email: string;
  ruolo: { id: number; nome: string } | null;
  attivo: boolean;
  /** ISO; null = mai entrato */
  ultimoAccesso: string | null;
  creatoIl: string;
  /** Mai usato: si può eliminare */
  eliminabile: boolean;
  /** È chi guarda */
  tu: boolean;
}

export interface ElencoPersone {
  voci: Persona[];
  attivi: number;
  limite: number;
}

/** Un ruolo che il cliente può assegnare */
export interface RuoloPersona {
  id: number;
  nome: string;
  descrizione: string;
}

/** I dati del modulo: nuovo account (con password) o modifica */
export interface DatiPersona {
  nome: string;
  cognome: string;
  email: string;
  ruolo: number | null;
  password?: string;
}
