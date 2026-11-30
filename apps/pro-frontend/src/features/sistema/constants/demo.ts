// src/features/sistema/constants/demo.ts — la demo dei tenant demo (ADR117 fase 4)
import type { FaseDemo } from '../types/demo';

/** Ogni quanto si rilegge lo stato mentre la demo si prepara (ms) */
export const DEMO_RILETTURA_MS = 2048;

/** Le fasi del lavoro, nell'ordine, con le parole per chi guarda */
export const FASI_DEMO: { fase: Exclude<FaseDemo, 'fatta' | 'errore'>; etichetta: string }[] = [
  { fase: 'eliminazione', etichetta: 'Eliminazione di dati e configurazione' },
  { fase: 'avvio', etichetta: 'Avvio di Vigilo con il settore' },
  { fase: 'generazione', etichetta: 'Generazione della storia' },
  { fase: 'avvisi', etichetta: 'Avvisi' },
];

/** Durate proposte per riaccendere le email (ore, potenze di 2) */
export const ORE_EMAIL_DEMO = [1, 2, 4, 8, 16, 32, 64];

export const demoInCorso = (fase: FaseDemo | undefined | null): boolean => !!fase && fase !== 'fatta' && fase !== 'errore';
