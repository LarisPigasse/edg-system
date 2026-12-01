// src/features/sistema/types/vigilo.ts — Vigilo visto da EDG Pro

/** Un tipo di fornitore del catalogo comune (vigilo-service, F0) */
export interface TipoFornitore {
  /** Stabile: serve al codice e ai report */
  chiave: string;
  nome: string;
  attivo: boolean;
  ordine: number;
  /** Quanti fornitori lo usano, in tutti i tenant (solo per root) */
  fornitori?: number;
}

// -----------------------------------------------------------------------------
// La libreria di Vigilo in sola lettura (GET /piattaforma/libreria, ADR117 fase 7)
// -----------------------------------------------------------------------------

export type TipoSoggettoVigilo = 'veicolo' | 'macchina' | 'attrezzatura' | 'sede' | 'persona' | 'azienda';
export type NaturaVigilo = 'adempimento' | 'manutenzione' | 'abilitazione' | 'documento' | 'pagamento' | 'promemoria';

/** Un settore della libreria con i suoi numeri */
export interface SettoreVigilo {
  chiave: string;
  nome: string;
  descrizione: string | null;
  /** Nome di un'icona del registro di @edg/ui */
  icona: string | null;
  sempreProposto: boolean;
  versione: number;
  /** Voci in vigore che il settore propone */
  categorie: number;
  controlli: number;
  /** Tenant avviati (esclusi i demo) che lo hanno applicato */
  tenant: number;
}

/** Un settore che propone la voce: preselezionata = già spuntata nella procedura di avvio */
export interface SettoreDellaVoce {
  chiave: string;
  preselezionata: boolean;
}

interface VoceLibreria {
  chiave: string;
  nome: string;
  descrizione: string | null;
  versione: number;
  /** Che cosa è cambiato nell'ultima versione (dalla 2) */
  novita: string | null;
  settori: SettoreDellaVoce[];
  /** Tenant (esclusi i demo) con la loro copia attiva */
  inUso: number;
}

export interface CategoriaVigilo extends VoceLibreria {
  icona: string | null;
  ritirata: boolean;
  testi: { campi: string; contatori: string };
}

export interface ControlloVigilo extends VoceLibreria {
  /** Codice della bozza (V01, F12...) */
  codice: string | null;
  natura: NaturaVigilo;
  /** Vuoto = tutti i soggetti del tipo */
  categorie: { chiave: string; nome: string }[];
  riferimentoNormativo: string | null;
  note: string | null;
  ritirato: boolean;
  frasi: { cadenza: string; preavvisi: string; tolleranza: string };
  testi: { automatico: string; destinatari: string; rinnovo: string; rinvio: string; registrazione: string };
}

export interface GruppoLibreria {
  tipo: TipoSoggettoVigilo;
  categorie: CategoriaVigilo[];
  controlli: ControlloVigilo[];
}

export interface LibreriaVigilo {
  /** Tenant reali che hanno fatto la procedura di avvio: il "su quanti" dell'uso */
  tenantAvviati: number;
  settori: SettoreVigilo[];
  tipi: GruppoLibreria[];
}
