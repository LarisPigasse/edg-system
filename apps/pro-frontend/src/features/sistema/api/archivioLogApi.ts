// src/features/sistema/api/archivioLogApi.ts — archivio dei log in log-service (ADR137)
//
// Limiti e anteprima per chi gestisce i tenant; elenco, "Archivia ora",
// scarico ed eliminazione solo per root. Lo scarico legge il file come blob
// con il token (un collegamento diretto non porterebbe l'accesso).
import { apiFetch, getAuthToken } from '@edg/auth';

import type { ApiResponse } from '../../../shared/types/api';
import type { AnteprimaArchivio, ChiaveTenantArchivio, LimitiConservazione, SchedaArchivio, StatoArchivio } from '../types/archivioLog';

const BASE = '/api/log/archivio';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

/** Una lettura per pagina: i limiti cambiano solo con il servizio */
let limitiInCorso: Promise<LimitiConservazione> | null = null;
export const leggiLimitiConservazione = (): Promise<LimitiConservazione> => {
  limitiInCorso ??= apiFetch<ApiResponse<LimitiConservazione>>(`${BASE}/limiti`)
    .then(r => r.data as LimitiConservazione)
    .catch(e => {
      limitiInCorso = null;
      throw e;
    });
  return limitiInCorso;
};

export const anteprimaArchivio = (tenant: ChiaveTenantArchivio, giorni: number) =>
  apiFetch<ApiResponse<AnteprimaArchivio>>(`${BASE}/anteprima?tenantId=${tenant}&giorni=${giorni}`).then(r => r.data as AnteprimaArchivio);

export const leggiArchivio = () => apiFetch<ApiResponse<StatoArchivio>>(BASE).then(r => r.data as StatoArchivio);

export const archiviaOra = () => apiFetch<ApiResponse<unknown>>(`${BASE}/esegui`, { method: 'POST' });

export const eliminaArchivio = (s: Pick<SchedaArchivio, 'tenant' | 'mese'>) =>
  apiFetch<ApiResponse<SchedaArchivio>>(`${BASE}/file/${s.tenant}/${s.mese}`, { method: 'DELETE' });

/** Scarica il .jsonl.gz di un mese (il browser lo salva con il nome del servizio) */
export async function scaricaArchivio(s: Pick<SchedaArchivio, 'tenant' | 'mese'>): Promise<void> {
  const url = `${API_BASE_URL}${BASE}/file/${s.tenant}/${s.mese}`;
  const chiedi = () => fetch(url, { cache: 'no-store', headers: { Authorization: `Bearer ${getAuthToken() ?? ''}` } });
  let r = await chiedi();
  if (r.status === 401) {
    await apiFetch(`${BASE}/limiti`).catch(() => undefined); // rinnova il token
    r = await chiedi();
  }
  if (!r.ok) {
    const testo = await r.text();
    let messaggio = `Errore ${r.status}`;
    try {
      messaggio = JSON.parse(testo).message ?? messaggio;
    } catch {
      /* testo non JSON */
    }
    throw new Error(messaggio);
  }
  const blob = await r.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `log-${s.tenant}-${s.mese}.jsonl.gz`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4096);
}
