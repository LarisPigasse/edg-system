// src/features/sistema/types/situazioneModulo.ts — la situazione di un modulo presso i clienti
// Stessa forma di GET /auth/modules/:key/attivazioni (auth-service, utils/situazioneModuli.ts).

export type TipoAttivazione = 'prova' | 'abbonamento' | 'senza-scadenza' | 'sospeso' | 'scaduto';
export type EventoPromemoria = 'fine' | 'scaduto' | 'eliminazione';

export interface PromemoriaInviato {
  evento: EventoPromemoria;
  /** Giorni prima: 32, 8, 1 per la fine; 0 per "scaduto"; il preavviso per l'eliminazione */
  soglia: number;
  statoAttivazione: string;
  /** La data a cui si riferiva (ISO) */
  riferimento: string;
  esito: 'inviato' | 'parziale' | 'fallito' | 'nessuno';
  destinatari: { email: string; chi: 'cliente' | 'edg'; esito: 'inviato' | 'fallito'; errore?: string }[];
  tentativi: number;
  /** ISO */
  quando: string;
}

export interface RigaSituazione {
  tenant: { id: number; name: string; clienteUuid: string | null; isActive: boolean; isDemo: boolean };
  status: string;
  tipo: TipoAttivazione;
  startsAt: string;
  endsAt: string | null;
  expiredAt: string | null;
  eliminazioneDati: string | null;
  /** Fino alla fine (prova, abbonamento) o all'eliminazione dei dati (scaduto) */
  giorniRimasti: number | null;
  notes: string | null;
  promemoria: PromemoriaInviato[];
}

export interface SituazioneModulo {
  modulo: { key: string; name: string; trialDays: number };
  righe: RigaSituazione[];
}
