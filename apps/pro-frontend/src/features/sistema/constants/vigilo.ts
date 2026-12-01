// src/features/sistema/constants/vigilo.ts
//
// Le parole e le icone di Vigilo che servono a EDG Pro (libreria in sola
// lettura, ADR117 fase 7). Sono una copia di quelle di app-frontend
// (vigilo/constants/tipiSoggetto e nature): un pacchetto condiviso per due
// elenchi così corti non varrebbe la candela. I testi delle regole (cadenza,
// destinatari...) arrivano invece già scritti dal servizio.
import { Briefcase, Building2, Factory, Truck, Users, Wrench, type LucideIcon } from '@edg/ui';

import type { NaturaVigilo, TipoSoggettoVigilo } from '../types/vigilo';

export const TIPI_SOGGETTO_VIGILO: Record<TipoSoggettoVigilo, { plurale: string; icona: LucideIcon }> = {
  veicolo: { plurale: 'Veicoli', icona: Truck },
  macchina: { plurale: 'Macchine', icona: Factory },
  attrezzatura: { plurale: 'Attrezzature', icona: Wrench },
  sede: { plurale: 'Sedi', icona: Building2 },
  persona: { plurale: 'Persone', icona: Users },
  azienda: { plurale: 'Azienda', icona: Briefcase },
};

export const NATURE_VIGILO: Record<NaturaVigilo, string> = {
  adempimento: 'Adempimento',
  manutenzione: 'Manutenzione',
  abilitazione: 'Abilitazione',
  documento: 'Documento',
  pagamento: 'Pagamento',
  promemoria: 'Promemoria',
};

/**
 * Larghezze della finestra da cui la tabella dei controlli mostra più colonne:
 * sotto `media` solo Controllo e In uso; da `media` anche Settori; da `larga`
 * anche Codice e Cadenza; da `ampia` tutte (Natura e Versione).
 */
export const LARGHEZZE_LIBRERIA = {
  media: '(min-width: 640px)',
  larga: '(min-width: 1024px)',
  ampia: '(min-width: 1280px)',
} as const;
