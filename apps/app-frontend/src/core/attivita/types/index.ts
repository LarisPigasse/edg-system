// src/core/attivita/types/index.ts — attività del proprio spazio (ADR133)

export type TipoAttivita = 'modifiche' | 'accessi' | 'assistenza';

/** Una voce, come la dà log-service: già pensata per il cliente */
export interface VoceAttivita {
  id: string;
  /** ISO */
  quando: string;
  tipo: TipoAttivita;
  /** Email di chi ha agito, o "Assistenza EDG (nome)" */
  chi: string;
  /** Ha agito EDG (accesso assistito) */
  edg: boolean;
  cosa: string;
  /** Chiave del modulo; null = piattaforma (accessi, account) */
  modulo: string | null;
  esito: 'successo' | 'fallito' | 'parziale';
}

/** GET /api/log/attivita */
export interface PaginaAttivita {
  voci: VoceAttivita[];
  totale: number;
  pagina: number;
  righe: number;
  /** Righe al massimo in un'esportazione (parametro di log-service) */
  esportaMassimo: number;
}

export type Periodo = 'tutto' | 'oggi' | 'settimana' | 'mese' | 'anno';

export interface FiltriAttivita {
  tipo: TipoAttivita | 'tutte';
  periodo: Periodo;
  /** Email; undefined = tutte le persone */
  persona?: string;
  /** Chiave del modulo o 'piattaforma'; undefined = tutti i moduli */
  modulo?: string;
  cerca: string;
}
