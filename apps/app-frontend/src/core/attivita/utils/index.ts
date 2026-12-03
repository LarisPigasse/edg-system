// src/core/attivita/utils/index.ts — date, testi ed esportazione delle attività (ADR133)
import { csvDate, type CsvColumn, type PdfColumn } from '@edg/ui';

import { FILTRI_TIPO, PERIODI, PIATTAFORMA, TIPO_ATTIVITA } from '../constants';
import type { FiltriAttivita, Periodo, VoceAttivita } from '../types';

const QUANDO = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** "3 dic 2026, 10:58" (ora del dispositivo) */
export const quando = (iso: string): string => QUANDO.format(new Date(iso));

/** L'inizio del periodo, nell'ora del dispositivo (pura data `adesso`) */
export function inizioPeriodo(p: Periodo, adesso = new Date()): Date | null {
  const d = new Date(adesso.getFullYear(), adesso.getMonth(), adesso.getDate());
  if (p === 'oggi') return d;
  if (p === 'settimana') return new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7);
  if (p === 'mese') return new Date(d.getFullYear(), d.getMonth() - 1, d.getDate());
  if (p === 'anno') return new Date(d.getFullYear(), 0, 1);
  return null;
}

/** "Piattaforma" o il nome del modulo */
export const nomeModulo = (chiave: string | null, nomi: ReadonlyMap<string, string>): string =>
  chiave ? (nomi.get(chiave) ?? chiave.charAt(0).toUpperCase() + chiave.slice(1)) : 'Piattaforma';

/** I filtri in parole, per il sottotitolo del PDF */
export function filtriInParole(f: FiltriAttivita, nomi: ReadonlyMap<string, string>): string {
  const parti = [
    f.tipo !== 'tutte' ? FILTRI_TIPO.find(t => t.value === f.tipo)?.label : null,
    f.modulo ? nomeModulo(f.modulo === PIATTAFORMA ? null : f.modulo, nomi) : null,
    f.periodo !== 'tutto' ? PERIODI.find(p => p.value === f.periodo)?.label.toLowerCase() : null,
    f.persona ?? null,
    f.cerca.trim() ? `«${f.cerca.trim()}»` : null,
  ].filter(Boolean);
  return parti.length ? parti.join(' · ') : 'tutte le attività';
}

export const colonnePdf = (nomi: ReadonlyMap<string, string>): PdfColumn<VoceAttivita>[] => [
  { header: 'Quando', accessor: v => quando(v.quando) },
  { header: 'Chi', accessor: v => v.chi },
  { header: 'Che cosa', accessor: v => v.cosa },
  { header: 'Tipo', accessor: v => TIPO_ATTIVITA[v.tipo].testo },
  { header: 'Modulo', accessor: v => nomeModulo(v.modulo, nomi) },
];

export const colonneCsv = (nomi: ReadonlyMap<string, string>): CsvColumn<VoceAttivita>[] => [
  { header: 'Data', accessor: v => csvDate(v.quando) },
  { header: 'Ora', accessor: v => new Date(v.quando).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) },
  { header: 'Chi', accessor: v => v.chi },
  { header: 'Che cosa', accessor: v => v.cosa },
  { header: 'Tipo', accessor: v => TIPO_ATTIVITA[v.tipo].testo },
  { header: 'Modulo', accessor: v => nomeModulo(v.modulo, nomi) },
  { header: 'Esito', accessor: v => (v.esito === 'successo' ? 'riuscito' : 'non riuscito') },
];

/** "2026-12-03" del dispositivo, per il nome dei file */
export const oggi = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
