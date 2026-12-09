// src/core/guida/piattaforma — i capitoli della piattaforma (ADR135)
//
// Le funzioni che non sono di un modulo: accesso, menu, account, avvisi,
// attività, assistenza EDG e la guida stessa. Un capitolo è un gruppo di
// compiti: ogni "## …" del testo è un compito. Si carica solo quando serve.
import { ACCESSI_ASSISTENZA_PATH, PERMESSO_ACCESSI_ASSISTENZA } from '../../assistenza/constants';
import { ATTIVITA_PATH, PERMESSO_ATTIVITA } from '../../attivita/constants';
import { NOTIFICATIONS_PATH } from '../../notifications/constants';
import { PERMESSO_PERSONE, PERSONE_PATH } from '../../persone/constants';
import { GUIDA_PATH } from '../constants';
import type { CapitoloGuida } from '../types';
import primiPassi from './primi-passi.md?raw';
import account from './account.md?raw';
import avvisi from './avvisi.md?raw';
import attivita from './attivita.md?raw';
import assistenza from './assistenza.md?raw';
import guida from './guida.md?raw';
import persone from './persone.md?raw';

export const capitoli: CapitoloGuida[] = [
  { id: 'primi-passi', titolo: 'Primi passi', descrizione: 'Entrare, muoversi fra i moduli e uscire', pagine: ['/'], testo: primiPassi },
  { id: 'account', titolo: 'Il tuo account', descrizione: 'Profilo, ruolo e password', pagine: ['/profile', '/change-password'], testo: account },
  { id: 'avvisi', titolo: 'Gli avvisi', descrizione: 'La campanella e la pagina I miei avvisi', pagine: [NOTIFICATIONS_PATH], testo: avvisi },
  {
    id: 'persone',
    titolo: 'Le persone della tua azienda',
    descrizione: 'Account, ruoli e password, per l’amministratore',
    pagine: [PERSONE_PATH],
    permission: PERMESSO_PERSONE,
    testo: persone,
  },
  {
    id: 'attivita',
    titolo: 'Le attività del vostro spazio',
    descrizione: 'Chi ha fatto che cosa, per l’amministratore',
    pagine: [ATTIVITA_PATH],
    permission: PERMESSO_ATTIVITA,
    testo: attivita,
  },
  {
    id: 'assistenza',
    titolo: 'L’assistenza EDG',
    descrizione: 'Quando EDG entra nel vostro spazio, per l’amministratore',
    pagine: [ACCESSI_ASSISTENZA_PATH],
    permission: PERMESSO_ACCESSI_ASSISTENZA,
    testo: assistenza,
  },
  { id: 'guida', titolo: 'Usare la guida', descrizione: 'Il ? di ogni pagina e la ricerca', pagine: [GUIDA_PATH, `${GUIDA_PATH}/:gruppo/:capitolo`], testo: guida },
];
