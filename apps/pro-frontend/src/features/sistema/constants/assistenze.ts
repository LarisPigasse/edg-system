// src/features/sistema/constants/assistenze.ts — elenco degli accessi assistiti (ADR085)
//
// auth-service accetta un periodo da 1 a 256 giorni e fino a 256 righe:
// qui le scelte offerte, in potenze di 2 come per l'Uso, più tutto l'archivio
// (nessun periodo).
import type { SelectOption } from '@edg/ui';

export const PERIODO_ASSISTENZE_PREDEFINITO = 32;

/** Nessun periodo: tutto l'archivio. Lo usa anche "Tutti" della scheda del tenant */
export const PERIODO_TUTTO = 'tutto';

export const PERIODI_ASSISTENZE: SelectOption[] = [
  ...[8, 32, 128, 256].map(g => ({ value: String(g), label: `Ultimi ${g} giorni` })),
  { value: PERIODO_TUTTO, label: "Tutto l'archivio" },
];

/** Righe lette al massimo: se si arriva qui, sotto la tabella si invita a restringere i filtri */
export const LIMITE_ELENCO_ASSISTENZE = 64;

/** Accessi mostrati nel riquadro della scheda del tenant */
export const ULTIMI_ACCESSI_SCHEDA = 4;
