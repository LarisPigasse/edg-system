// src/features/vigilo/utils/invii.ts — le email automatiche sospese, in parole (pure)

import type { Sospensione, StatoInvii } from '../types/invii';

const DATA = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });

/** "10 dic 2026" */
const quando = (s: Sospensione): string => DATA.format(new Date(s.il));

/** La riga di Configurazione: "partono", "sospese da EDG dal 10 dic 2026"… */
export function fraseInvii(s: StatoInvii): string {
  if (s.edg) return `sospese da EDG dal ${quando(s.edg)}: gli avvisi si vedono solo nell’app`;
  if (s.cliente) return `sospese dal ${quando(s.cliente)}${s.cliente.email ? ` (${s.cliente.email})` : ''}: gli avvisi si vedono solo nell’app`;
  if (!s.attive) return 'spente (tenant di prova): gli avvisi si vedono solo nell’app';
  return 'partono come scelto da ciascuno nelle sue preferenze';
}

/** Chi le ha sospese, per l'avviso nelle pagine; null se partono o se è un tenant di prova */
export function chiHaSospeso(s: StatoInvii | null): 'edg' | 'cliente' | null {
  if (!s) return null;
  if (s.edg) return 'edg';
  if (s.cliente) return 'cliente';
  return null;
}
