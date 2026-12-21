// src/features/vigilo/utils/assegnazioni.ts
//
// Assegnazioni (2026-12-21): in corso, future e terminate; chi lascia il mezzo
// al cambio di conducente (come daTerminare del servizio: iniziate prima del
// nuovo inizio e non ancora finite) e i testi del riepilogo "In uso a" / "Usa".
import { aggiungiGiorni, giornoCon } from './giorni';

interface Periodo {
  dal: string;
  al: string | null;
}

export const inCorsoIl = (a: Periodo, giorno: string): boolean => a.dal <= giorno && (!a.al || a.al >= giorno);
export const futura = (a: Periodo, oggi: string): boolean => a.dal > oggi;
export const terminata = (a: Periodo, oggi: string): boolean => !!a.al && a.al < oggi;

/** Chi lascia il mezzo se un'altra persona lo prende da `dal` */
export const daTerminare = <T extends Periodo & { persona: { uuid: string } | null }>(altre: T[], dal: string, persona: string): T[] =>
  altre.filter(a => a.persona?.uuid !== persona && a.dal < dal && (!a.al || a.al >= dal));

/** L'ultimo giorno d'uso di chi lascia il mezzo */
export const giornoPrima = (dal: string): string => aggiungiGiorni(dal, -1);

/** Prima le in corso, poi le future, poi le terminate (dalla più recente) */
export function ordinaAssegnazioni<T extends Periodo>(righe: T[], oggi: string): T[] {
  const peso = (a: T) => (inCorsoIl(a, oggi) ? 0 : futura(a, oggi) ? 1 : 2);
  return [...righe].sort((x, y) => peso(x) - peso(y) || y.dal.localeCompare(x.dal));
}

/** "Mario Rossi", "Mario Rossi e Luca Bianchi", "Mario Rossi e altri 2" */
export function elencoNomi(nomi: string[]): string {
  if (nomi.length <= 2) return nomi.join(' e ');
  return `${nomi[0]} e altri ${nomi.length - 1}`;
}

/** La riga del periodo: "dal 3 mar 2026", "dal 3 mar 2026 al 9 apr 2026" */
export const periodoTesto = (a: Periodo): string => `${giornoCon('da', a.dal)}${a.al ? ` ${giornoCon('a', a.al)}` : ''}`;
