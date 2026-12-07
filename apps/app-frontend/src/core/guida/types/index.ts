// src/core/guida/types — la guida di app-frontend (ADR135)
import type { BloccoMarkdown } from '@edg/ui';

import type { CondizionePermessi } from '../../modules/types';

/**
 * Un capitolo della guida: un gruppo di compiti ("Rifornimenti"), ognuno in
 * una sezione "## Registrare un rifornimento" del testo Markdown.
 */
export interface CapitoloGuida {
  /** Unico nel suo gruppo: va nell'indirizzo /guida/<gruppo>/<id> */
  id: string;
  titolo: string;
  /** Una riga sotto il titolo, nell'indice e nella pagina */
  descrizione?: string;
  /**
   * Le pagine di cui parla, per il "?" dell'header: percorsi come quelli
   * delle rotte (':id' compreso), relativi alla base del modulo ('' = home
   * del modulo); per la piattaforma assoluti ('/avvisi').
   */
  pagine?: string[];
  /** Permesso richiesto per vederlo; assente = chiunque veda il gruppo */
  permission?: string;
  /** Condizione in più, come per le pagine del modulo */
  quando?: CondizionePermessi;
  /** Il testo, in Markdown (ridotto: vedi Markdown di @edg/ui) */
  testo: string;
}

/** Caricamento della guida di un modulo (o della piattaforma), a richiesta */
export type CaricaGuida = () => Promise<CapitoloGuida[]>;

/** Da dove viene una parte della guida: la piattaforma o un modulo che l'utente può aprire */
export interface FonteGuida {
  /** 'piattaforma' o la chiave del modulo */
  key: string;
  nome: string;
  /** Base delle rotte del modulo; '' per la piattaforma */
  basePath: string;
  carica: CaricaGuida;
}

/** Una sezione di un capitolo: un compito */
export interface SezioneGuida {
  id: string;
  titolo: string;
  blocchi: BloccoMarkdown[];
  /** Testo semplice, per l'estratto dei risultati */
  testo: string;
  /** Titolo e testo senza maiuscole né accenti, per cercare */
  cercabile: string;
}

/** Un capitolo pronto da mostrare: con le sue sezioni */
export interface CapitoloLetto extends CapitoloGuida {
  /** I blocchi prima della prima sezione (introduzione) */
  introduzione: BloccoMarkdown[];
  sezioni: SezioneGuida[];
}

/** Una parte della guida, già filtrata secondo i permessi */
export interface GruppoGuida {
  key: string;
  nome: string;
  basePath: string;
  capitoli: CapitoloLetto[];
}

/** Un risultato della ricerca */
export interface RisultatoGuida {
  gruppo: GruppoGuida;
  capitolo: CapitoloLetto;
  /** Assente = l'introduzione del capitolo */
  sezione?: SezioneGuida;
  estratto: string;
}
