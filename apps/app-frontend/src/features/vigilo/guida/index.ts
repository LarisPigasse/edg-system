// src/features/vigilo/guida — i capitoli di Vigilo nella guida (ADR135)
//
// Si caricano solo quando servono (pagina della guida o "?" dell'header). Un
// capitolo è un gruppo di compiti, ogni "## …" del testo un compito; `pagine`
// sono relative alla base del modulo ('' = Dashboard). Chi vede che cosa:
// le stesse condizioni del menu (utils/capacita).
import type { CapitoloGuida } from '../../../core/guida/types';
import { conCosti, soloAddetto, ufficio } from '../utils/capacita';
import lavoro from './lavoro.md?raw';
import comeFunziona from './come-funziona.md?raw';
import dashboard from './dashboard.md?raw';
import soggetti from './soggetti.md?raw';
import scadenze from './scadenze.md?raw';
import guasti from './guasti.md?raw';
import contatoriRifornimenti from './contatori-rifornimenti.md?raw';
import documenti from './documenti.md?raw';
import calendario from './calendario.md?raw';
import fornitori from './fornitori.md?raw';
import avvisi from './avvisi.md?raw';
import speseCosti from './spese-costi.md?raw';
import avvio from './avvio.md?raw';
import configurazione from './configurazione.md?raw';

export const capitoli: CapitoloGuida[] = [
  // l'addetto vede questo e gli avvisi; l'ufficio tutti gli altri
  {
    id: 'lavoro',
    titolo: 'Il tuo lavoro in Vigilo',
    descrizione: 'Le tue scadenze e i tuoi mezzi, dal telefono',
    pagine: ['mie-scadenze', 'miei-mezzi'],
    quando: soloAddetto,
    testo: lavoro,
  },
  { id: 'come-funziona', titolo: 'Come funziona Vigilo', descrizione: 'Soggetti, controlli, scadenze e i colori degli stati', quando: ufficio, testo: comeFunziona },
  { id: 'dashboard', titolo: 'La Dashboard', descrizione: 'Che cosa fare e in che ordine', pagine: [''], quando: ufficio, testo: dashboard },
  {
    id: 'soggetti',
    titolo: 'I soggetti',
    descrizione: 'Aggiungere, modificare, sospendere e archiviare',
    pagine: ['soggetti', 'soggetti/nuovo', 'soggetti/:id'],
    quando: ufficio,
    testo: soggetti,
  },
  {
    id: 'scadenze',
    titolo: 'Le scadenze',
    descrizione: 'Registrare, rinviare, completare e confermare',
    pagine: ['scadenze'],
    quando: ufficio,
    testo: scadenze,
  },
  { id: 'guasti', titolo: 'Guasti e riparazioni', descrizione: 'Segnalare, riparare, rimettere in servizio', quando: ufficio, testo: guasti },
  {
    id: 'contatori-rifornimenti',
    titolo: 'Contatori e rifornimenti',
    descrizione: 'Km, ore, carburante e spese d’uso dei mezzi',
    quando: ufficio,
    testo: contatoriRifornimenti,
  },
  { id: 'documenti', titolo: 'Documenti e foto', descrizione: 'Caricare, fotografare, ritrovare', quando: ufficio, testo: documenti },
  { id: 'calendario', titolo: 'Il calendario', descrizione: 'Le scadenze giorno per giorno', pagine: ['calendario'], quando: ufficio, testo: calendario },
  { id: 'fornitori', titolo: 'I fornitori', descrizione: 'La rubrica di chi esegue i controlli', pagine: ['fornitori'], quando: ufficio, testo: fornitori },
  {
    id: 'spese-costi',
    titolo: 'Spese e costi',
    descrizione: 'Spese, costo dei mezzi, analisi e stima dei servizi',
    pagine: ['stima'],
    quando: conCosti,
    testo: speseCosti,
  },
  // per tutti in Vigilo, addetto compreso
  { id: 'avvisi', titolo: 'Gli avvisi di Vigilo', descrizione: 'Preferenze, email e destinatari', pagine: ['avvisi'], testo: avvisi },
  // chi configura (come le due pagine nel manifest)
  { id: 'avvio', titolo: 'L’avvio di Vigilo', descrizione: 'La prima preparazione e le voci dalla libreria', pagine: ['avvio'], permission: 'vigilo.config', testo: avvio },
  {
    id: 'configurazione',
    titolo: 'La configurazione',
    descrizione: 'Categorie, controlli, cadenze e regole',
    pagine: ['configurazione'],
    permission: 'vigilo.config',
    testo: configurazione,
  },
];
