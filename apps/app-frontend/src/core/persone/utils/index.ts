// src/core/persone/utils — regole della pagina Persone e accessi (ADR136), senza React
import { validatePassword } from '@edg/auth';

import { NOMI_RUOLI } from '../constants';
import type { DatiPersona, Persona } from '../types';

/** "Mario Rossi", altrimenti l'email */
export const nomePersona = (p: Pick<Persona, 'nome' | 'cognome' | 'email'>): string =>
  [p.nome, p.cognome].filter(v => v && v.trim()).join(' ').trim() || p.email;

/** Il ruolo come lo legge il cliente */
export const nomeRuolo = (codice: string | null | undefined): string => (codice ? (NOMI_RUOLI[codice] ?? codice) : '—');

/** "mai entrato", "oggi alle 10:32", "ieri alle 18:04", "7 dic 2026 alle 10:32" */
export function quandoAccesso(iso: string | null, adesso: Date = new Date()): string {
  if (!iso) return 'mai entrato';
  const d = new Date(iso);
  const ora = d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  const giorno = (x: Date) => x.toDateString();
  const ieri = new Date(adesso);
  ieri.setDate(ieri.getDate() - 1);
  if (giorno(d) === giorno(adesso)) return `oggi alle ${ora}`;
  if (giorno(d) === giorno(ieri)) return `ieri alle ${ora}`;
  return `${d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' })} alle ${ora}`;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Che cosa manca o non va nel modulo, in parole (vuoto = si può salvare) */
export function problemiPersona(d: DatiPersona, nuovo: boolean): string[] {
  const p: string[] = [];
  if (!d.email.trim()) p.push("manca l'email");
  else if (!EMAIL.test(d.email.trim())) p.push("l'email non è valida");
  if (!d.ruolo) p.push('manca il ruolo');
  if (nuovo) p.push(...problemiPassword(d.password ?? ''));
  return p;
}

/** La password rispetta i requisiti? (vuoto = sì) */
export const problemiPassword = (password: string): string[] =>
  !password ? ['manca la password'] : validatePassword(password).valid ? [] : ['la password non rispetta i requisiti'];

/** Il corpo per auth-service: nome e cognome puliti, email in minuscolo */
export const corpoPersona = (d: DatiPersona) => ({
  nome: d.nome.trim(),
  cognome: d.cognome.trim(),
  email: d.email.trim().toLowerCase(),
  ruolo: d.ruolo as number,
  ...(d.password ? { password: d.password } : {}),
});

/** I dati di partenza del modulo */
export const datiIniziali = (p: Persona | null): DatiPersona => ({
  nome: p?.nome ?? '',
  cognome: p?.cognome ?? '',
  email: p?.email ?? '',
  ruolo: p?.ruolo?.id ?? null,
  password: '',
});
