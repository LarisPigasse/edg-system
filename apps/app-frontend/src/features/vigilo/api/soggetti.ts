// src/features/vigilo/api/soggetti.ts
import type { RiferimentoSoggetto } from '../types/scadenze';
import type { AccountCollegabile, Assegnazione, AssegnazioneCreata, DatiAssegnazione, DatiSoggetto, EsitoSalvataggio, EsitoStato, FiltriSoggetti, OrdinaSoggetti, RegistrazioneStorico, Soggetto, StatoSoggetto } from '../types/soggetti';
import type { TipoSoggetto } from '../types/valori';
import { leggi, leggiFinoA, leggiTutti, richiesta } from './client';
import { query } from './scadenze';

/** Le sedi, per i filtri */
export const leggiSedi = () => leggiTutti<RiferimentoSoggetto>('/soggetti?tipo=sede&ordina=nome');

export interface RichiestaSoggetti extends FiltriSoggetti {
  tipo?: TipoSoggetto;
  testo?: string;
  ordina: OrdinaSoggetti;
  pagina: number;
  righe: number;
}

export async function leggiSoggetti(r: RichiestaSoggetti) {
  const risposta = await richiesta<Soggetto[]>(`/soggetti${query({ ...r })}`);
  return { righe: risposta.data, totale: risposta.meta?.total ?? risposta.data.length, altre: !!risposta.meta?.hasNext };
}

/** Tutti i soggetti dell'elenco filtrato, fino a `massimo` (per l'esportazione) */
export const leggiTuttiSoggetti = (r: Omit<RichiestaSoggetti, 'pagina' | 'righe'>, massimo = 1024) =>
  leggiFinoA<Soggetto>((pagina, righe) => leggiSoggetti({ ...r, pagina, righe }), massimo);

// --- Un soggetto ------------------------------------------------------------

/** `intestazioni`: INTESTAZIONE_SFONDO quando non è la scheda aperta dalla persona (ADR117) */
export const leggiSoggetto = (uuid: string, intestazioni?: Readonly<Record<string, string>>) => leggi<Soggetto>(`/soggetti/${uuid}`, intestazioni);

/** Gli account del cliente da collegare a una persona (B9b) */
export const leggiAccount = () => leggi<AccountCollegabile[]>('/account');

/** Collega (o scollega con null) un account a una persona */
export const collegaAccount = (persona: string, account: number | null) => richiesta<Soggetto>(`/soggetti/${persona}/account`, 'PUT', { account });

/** Attivo, sospeso, archiviato (codici in-servizio, fermo, dismesso) */
export const cambiaStatoSoggetto = (uuid: string, stato: StatoSoggetto) =>
  richiesta<Soggetto & EsitoStato>(`/soggetti/${uuid}/stato`, 'POST', { stato });

/** Lo storico: le registrazioni di tutte le sue scadenze, le più recenti per prime */
export async function leggiStorico(soggetto: string, pagina: number, righe: number) {
  const r = await richiesta<RegistrazioneStorico[]>(`/registrazioni${query({ soggetto, pagina, righe })}`);
  return { righe: r.data, totale: r.meta?.total ?? r.data.length, altre: !!r.meta?.hasNext };
}

/** Tutto lo storico di un soggetto, fino a `massimo` (per l'esportazione) */
export const leggiTuttoStorico = (soggetto: string, massimo = 1024) =>
  leggiFinoA<RegistrazioneStorico>((pagina, righe) => leggiStorico(soggetto, pagina, righe), massimo);

/** Chi usa un mezzo (soggetto) o quali mezzi usa una persona (persona) */
export const leggiAssegnazioni = (filtro: { soggetto: string } | { persona: string }) =>
  leggiTutti<Assegnazione>(`/assegnazioni${query({ ...filtro, ordina: 'dal', verso: 'desc' })}`);

/** Assegnazioni (2026-12-21): nuova (anche cambio di conducente), modifica o termine, eliminazione per errore */
export const creaAssegnazione = async (dati: DatiAssegnazione) => (await richiesta<AssegnazioneCreata>('/assegnazioni', 'POST', dati)).data;
export const modificaAssegnazione = async (uuid: string, dati: Partial<Pick<Assegnazione, 'dal' | 'al' | 'note'>>) =>
  (await richiesta<Assegnazione>(`/assegnazioni/${uuid}`, 'PATCH', dati)).data;
export const eliminaAssegnazione = (uuid: string) => richiesta<null>(`/assegnazioni/${uuid}`, 'DELETE');

/** I mezzi da assegnare: veicoli, macchine e attrezzature non archiviati, per nome */
export async function leggiMezziAssegnabili(): Promise<RiferimentoSoggetto[]> {
  const tipi = ['veicolo', 'macchina', 'attrezzatura'] as const;
  const elenchi = await Promise.all(tipi.map(t => leggiTutti<RiferimentoSoggetto>(`/soggetti?tipo=${t}&ordina=nome`)));
  return elenchi.flat();
}

/** Le persone, per scegliere il referente */
export const leggiPersone = () => leggiTutti<RiferimentoSoggetto>('/soggetti?tipo=persona&ordina=nome');

/** I mezzi in servizio di un tipo, per nome (es. per la stima dei costi) */
export const leggiMezziDelTipo = (tipo: 'veicolo' | 'macchina' | 'attrezzatura') =>
  leggiTutti<RiferimentoSoggetto>(`/soggetti?tipo=${tipo}&stato=in-servizio&ordina=nome`);

/** Nuovo soggetto: il servizio crea anche contatori e scadenze dei controlli automatici */
export const creaSoggetto = (dati: DatiSoggetto) => richiesta<Soggetto & EsitoSalvataggio>('/soggetti', 'POST', dati);

/** Modifica (senza il tipo, che non cambia) */
export const modificaSoggetto = (uuid: string, dati: Omit<DatiSoggetto, 'tipo'>) =>
  richiesta<Soggetto & EsitoSalvataggio>(`/soggetti/${uuid}`, 'PATCH', dati);
