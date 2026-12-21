// src/features/vigilo/types/soggetti.ts — soggetti (vigilo-service, soggetto.presenta)
import type { DatiPossesso, Possesso } from './costoMezzi';
import type { Contatore, Registrazione, RiferimentoSoggetto, Stato } from './scadenze';
import type { TipoSoggetto } from './valori';

export type StatoSoggetto = RiferimentoSoggetto['stato'];

export interface Soggetto {
  uuid: string;
  tipo: TipoSoggetto;
  categoria: { uuid: string; nome: string; icona: string | null } | null;
  nome: string;
  identificativo: string | null;
  /** "Targa", "Matricola"… */
  etichettaIdentificativo: string;
  codice: string | null;
  stato: StatoSoggetto;
  statoDal: string | null;
  /** Dati fissi del tipo (immatricolazione, marca…) */
  dati: Record<string, unknown>;
  /** Campi aggiuntivi della categoria */
  campi: Record<string, unknown>;
  sede: RiferimentoSoggetto | null;
  referente: RiferimentoSoggetto | null;
  contatori: Contatore[];
  /** In corso o future; per la persona `soggetto` è il mezzo che usa (riepilogo "In uso a" / "Usa") */
  assegnazioni: { uuid: string; persona: RiferimentoSoggetto | null; soggetto: RiferimentoSoggetto | null; dal: string; al: string | null }[];
  note: string | null;
  /** Solo negli elenchi e nel dettaglio: la situazione delle scadenze aperte */
  scadenze?: { aperte: number; statoPeggiore: Stato | null; urgenzaIl: string | null };
  /** Solo nel dettaglio di una persona: l'account collegato (B9b) */
  account?: AccountPersona | null;
  /** Solo persone e solo a chi ha vigilo.costi: €/h della manodopera (passo 8) */
  costoOrario?: number | null;
  /** Solo veicoli, macchine e attrezzature e solo a chi ha vigilo.costi (costo dei mezzi) */
  possesso?: Possesso | null;
  creatoIl: string;
  modificatoIl: string;
}

/** L'account collegato a una persona (B9b) */
export interface AccountPersona {
  id: number;
  nome: string;
  email: string;
}

/** GET /account: gli account del cliente, con la persona a cui sono già collegati */
export interface AccountCollegabile extends AccountPersona {
  /** Ha solo vigilo.own */
  addetto: boolean;
  persona: { uuid: string; nome: string } | null;
}

/** "attivi" = attivi e sospesi (gli archiviati si chiedono a parte) */
export type FiltroStato = 'attivi' | StatoSoggetto;

export interface FiltriSoggetti {
  categoria?: string;
  sede?: string;
  stato: FiltroStato;
}

export type OrdinaSoggetti = 'urgenza' | 'nome';

/** Esito di un cambio di stato (POST /soggetti/:id/stato) */
export interface EsitoStato {
  scadenzeChiuse: number;
  /** Al ripristino: quelle chiuse dall'archiviazione, con le loro date */
  scadenzeRiaperte: number;
  scadenzeCreate: number;
  assegnazioniTerminate: number;
}

/** Una registrazione dello storico, con la scadenza a cui appartiene */
export interface RegistrazioneStorico extends Registrazione {
  scadenza: { uuid: string; titolo: string } | null;
}

export interface Lettura {
  uuid: string;
  valore: number;
  lettoIl: string;
  fonte: 'manuale' | 'registrazione' | 'rifornimento' | 'telematica' | 'importazione';
  /** Minore di una precedente: da controllare */
  anomala: boolean;
  note: string | null;
  /** L'ha inserita chi chiede (l'addetto corregge solo le sue, B9b) */
  tua: boolean;
  /** Da dove viene se non è manuale (nell'elenco): non si elimina da sola, si corregge da lì */
  origine?: { tipo: 'registrazione' | 'rifornimento'; il: string; titolo: string | null } | null;
}

export interface Assegnazione {
  uuid: string;
  soggetto: RiferimentoSoggetto | null;
  persona: RiferimentoSoggetto | null;
  dal: string;
  al: string | null;
  note: string | null;
}

/** Nuova assegnazione (2026-12-21): `terminaAltre` = cambio di conducente */
export interface DatiAssegnazione {
  soggetto: string;
  persona: string;
  dal: string;
  al: string | null;
  note: string | null;
  terminaAltre: boolean;
}

/** La risposta alla creazione: con i nomi di chi ha lasciato il mezzo */
export type AssegnazioneCreata = Assegnazione & { terminate: string[] };

/** Il corpo di POST /soggetti e PATCH /soggetti/:id (i vuoti come null) */
export interface DatiSoggetto {
  tipo?: TipoSoggetto;
  categoria: string | null;
  nome: string;
  identificativo: string | null;
  codice: string | null;
  sede: string | null;
  referente: string | null;
  dati: Record<string, unknown>;
  campi: Record<string, unknown>;
  note: string | null;
  /** Solo persone, solo con vigilo.costi (passo 8) */
  costoOrario?: number | null;
  /** Solo mezzi, solo con vigilo.costi: null = non indicato */
  possesso?: DatiPossesso | null;
}

/** Esito di creazione e modifica: che cosa è successo alle scadenze */
export interface EsitoSalvataggio {
  scadenzeCreate: number;
  scadenzeCompletate?: number;
}
