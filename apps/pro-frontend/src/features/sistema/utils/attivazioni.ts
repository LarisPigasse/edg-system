// src/features/sistema/utils/attivazioni.ts
//
// L'attivazione di un modulo in parole ("Attivo fino al 06/11/2026 (tra 12
// giorni)"): la usano il riquadro del modulo nella finestra Moduli e il
// riquadro Moduli della scheda del tenant (ADR117 fase 6).
import type { TenantModuleView } from '../types/modules';
import { formatDate, relativeDays } from './activationDates';

/** Riga di stato: periodo e conseguenze, in parole */
export function descriviAttivazione(view: TenantModuleView): string {
  const a = view.activation;
  if (!a) return 'Non attivo';
  switch (a.status) {
    case 'prova':
      return a.endsAt ? `In prova fino al ${formatDate(a.endsAt)} (${relativeDays(a.endsAt)})` : 'In prova';
    case 'attivo':
      return a.endsAt ? `Attivo fino al ${formatDate(a.endsAt)} (${relativeDays(a.endsAt)})` : 'Attivo, senza scadenza';
    case 'sospeso':
      return `Sospeso dal ${formatDate(a.updatedAt)}: dati conservati`;
    case 'scaduto':
      return [
        `Scaduto il ${formatDate(a.expiredAt ?? a.endsAt ?? a.updatedAt)}`,
        view.purgeAt ? `dati conservati fino al ${formatDate(view.purgeAt)}` : null,
      ]
        .filter(Boolean)
        .join('; ');
  }
}
