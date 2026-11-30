// src/features/sistema/types/demo.ts — la demo di un tenant demo (ADR117 fase 4)

export type FaseDemo = 'eliminazione' | 'avvio' | 'generazione' | 'avvisi' | 'fatta' | 'errore';

export interface LavoroDemo {
  settore: string;
  nome: string;
  fase: FaseDemo;
  iniziataIl: string;
  finitaIl: string | null;
  da: number;
  esito: { conteggi: Record<string, number>; durataMs: number; problemi: string[]; inizio: string } | null;
  errore: string | null;
}

export interface CreazioneDemo {
  settore: string;
  nome: string;
  creataIl: string;
  creataDa: number | null;
  mesi: number;
  inizio: string;
  conteggi: Record<string, number>;
  durataMs: number;
}

export interface SettoreDemo {
  chiave: string;
  nome: string;
  /** Ha già una definizione della demo; gli altri sono "in arrivo" */
  disponibile: boolean;
}

export interface StatoDemo {
  creata: CreazioneDemo | null;
  /** Email degli avvisi riaccese fino a (ISO); null = solo nell'app */
  emailFino: string | null;
  lavoro: LavoroDemo | null;
  settori: SettoreDemo[];
  emailOreMassime: number;
}
