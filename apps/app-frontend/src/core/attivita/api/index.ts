// src/core/attivita/api/index.ts — attività del proprio spazio (log-service, ADR133)
//
// Il tenant lo decide log-service dal token: qui si passano solo i filtri.
import { apiFetch } from '@edg/auth';

import type { FiltriAttivita, PaginaAttivita } from '../types';
import { inizioPeriodo } from '../utils';

/** I parametri della richiesta dai filtri della pagina */
export function parametri(f: FiltriAttivita, pagina: number, righe: number): URLSearchParams {
  const p = new URLSearchParams({ pagina: String(pagina), righe: String(righe) });
  if (f.tipo !== 'tutte') p.set('tipo', f.tipo);
  const dal = inizioPeriodo(f.periodo);
  if (dal) p.set('dal', dal.toISOString());
  if (f.persona) p.set('persona', f.persona);
  if (f.modulo) p.set('modulo', f.modulo);
  if (f.cerca.trim()) p.set('cerca', f.cerca.trim());
  return p;
}

export const leggiAttivita = (f: FiltriAttivita, pagina: number, righe: number) =>
  apiFetch<PaginaAttivita>(`/api/log/attivita?${parametri(f, pagina, righe)}`);

export const leggiPersone = () => apiFetch<string[]>('/api/log/attivita/persone');
