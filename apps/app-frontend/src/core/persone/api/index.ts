// src/core/persone/api — le persone del cliente (/auth/persone, ADR136)
import { apiFetch } from '@edg/auth';

import type { DatiPersona, ElencoPersone, Persona, RuoloPersona } from '../types';

interface Envelope<T> {
  success: boolean;
  data: T;
}

const BASE = '/auth/persone';
const json = (method: string, corpo?: unknown) => ({ method, ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }) });

export const leggiPersone = async (): Promise<ElencoPersone> => (await apiFetch<Envelope<ElencoPersone>>(BASE)).data;

export const leggiRuoli = async (): Promise<RuoloPersona[]> => (await apiFetch<Envelope<RuoloPersona[]>>(`${BASE}/ruoli`)).data ?? [];

export const creaPersona = async (d: Required<DatiPersona>): Promise<Persona> => (await apiFetch<Envelope<Persona>>(BASE, json('POST', d))).data;

export const modificaPersona = async (uuid: string, d: Partial<DatiPersona>): Promise<Persona> =>
  (await apiFetch<Envelope<Persona>>(`${BASE}/${uuid}`, json('PUT', d))).data;

export const nuovaPassword = async (uuid: string, password: string): Promise<Persona> =>
  (await apiFetch<Envelope<Persona>>(`${BASE}/${uuid}/password`, json('POST', { password }))).data;

export const impostaAttivo = async (uuid: string, attivo: boolean): Promise<Persona> =>
  (await apiFetch<Envelope<Persona>>(`${BASE}/${uuid}/attivo`, json('PATCH', { attivo }))).data;

export const chiudiSessioni = async (uuid: string): Promise<number> =>
  (await apiFetch<Envelope<{ chiuse: number }>>(`${BASE}/${uuid}/sessioni/chiudi`, json('POST'))).data?.chiuse ?? 0;

export const eliminaPersona = async (uuid: string): Promise<void> => {
  await apiFetch<Envelope<null>>(`${BASE}/${uuid}`, json('DELETE'));
};
