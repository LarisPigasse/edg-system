// src/features/sistema/types/archivioLog.ts — archivio dei log (ADR137)
// Stessa forma delle risposte di log-service (/api/log/archivio*).

/** id del tenant, oppure 'piattaforma' per i log senza tenant */
export type ChiaveTenantArchivio = number | 'piattaforma';

export interface LimitiConservazione {
  predefinito: number;
  minimo: number;
  massimo: number;
}

/** Un file dell'archivio: un tenant, un mese */
export interface SchedaArchivio {
  tenant: ChiaveTenantArchivio;
  /** AAAA-MM */
  mese: string;
  eventi: number;
  byte: number;
  sha256: string;
  dal: string | null;
  al: string | null;
  creatoIl: string;
  aggiornatoIl: string;
}

export interface StatoArchivio {
  file: SchedaArchivio[];
  /** ISO */
  prossima: string;
  inCorso: boolean;
  ultimo: { quando: string; riuscito: boolean; messaggio: string | null } | null;
  conservazione: LimitiConservazione;
}

export interface AnteprimaArchivio {
  eventi: number;
  /** Prossimo giro e primo istante che resta nel database (ISO) */
  quando: string;
  confine: string;
}
