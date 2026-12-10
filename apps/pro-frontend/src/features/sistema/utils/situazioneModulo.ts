// src/features/sistema/utils/situazioneModulo.ts — la situazione di un modulo in parole (pure)
import type { PromemoriaInviato } from '../types/situazioneModulo';

const DATA = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });

/** "8 giorni prima della fine (12 gen 2027)" */
export const descriviPromemoria = (p: PromemoriaInviato): string => {
  const data = DATA.format(new Date(p.riferimento));
  if (p.evento === 'fine') return `${p.soglia} ${p.soglia === 1 ? 'giorno' : 'giorni'} prima della fine (${data})`;
  if (p.evento === 'scaduto') return `Periodo finito il ${data}`;
  return `${p.soglia} giorni prima dell'eliminazione dei dati (${data})`;
};
