// src/features/sistema/utils/libreriaVigilo.ts — filtri della libreria di Vigilo (ADR117 fase 7)
//
// Funzioni pure: la pagina tiene i filtri (settore, testo, ritirate) e qui si
// decide che cosa resta di ogni tipo di soggetto. La ricerca ignora maiuscole
// e accenti e guarda nome, codice, descrizione, riferimento normativo e
// categorie del controllo.
import type { CategoriaVigilo, ControlloVigilo, GruppoLibreria, LibreriaVigilo } from '../types/vigilo';

export interface FiltriLibreria {
  /** Chiave del settore; null = tutti */
  settore: string | null;
  testo: string;
  /** Mostrare anche le voci ritirate dalla libreria */
  ritirate: boolean;
}

export const FILTRI_INIZIALI: FiltriLibreria = { settore: null, testo: '', ritirate: false };

/** Minuscole e senza accenti: "Verifica periodica" trova "verifica" e "periodica" */
export const normalizza = (t: string): string =>
  t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

/** Ogni parola cercata deve comparire da qualche parte nei testi della voce */
const trova = (parole: string[], testi: (string | null | undefined)[]): boolean => {
  if (!parole.length) return true;
  const tutto = normalizza(testi.filter(Boolean).join(' '));
  return parole.every(p => tutto.includes(p));
};

const nelSettore = (v: { settori: { chiave: string }[] }, settore: string | null): boolean =>
  !settore || v.settori.some(s => s.chiave === settore);

export function filtraGruppo(g: GruppoLibreria, f: FiltriLibreria): GruppoLibreria {
  const parole = normalizza(f.testo).split(/\s+/).filter(Boolean);
  const categorie = g.categorie.filter(
    c => (f.ritirate || !c.ritirata) && nelSettore(c, f.settore) && trova(parole, [c.nome, c.descrizione])
  );
  const controlli = g.controlli.filter(
    c =>
      (f.ritirate || !c.ritirato) &&
      nelSettore(c, f.settore) &&
      trova(parole, [c.nome, c.codice, c.descrizione, c.riferimentoNormativo, ...c.categorie.map(k => k.nome)])
  );
  return { tipo: g.tipo, categorie, controlli };
}

/** Ci sono voci ritirate? Se no l'interruttore non serve */
export const haRitirate = (l: LibreriaVigilo): boolean =>
  l.tipi.some(g => g.categorie.some(c => c.ritirata) || g.controlli.some(c => c.ritirato));

/** I controlli che si applicano a una categoria, nell'ordine della libreria */
export const controlliDellaCategoria = (l: LibreriaVigilo, c: CategoriaVigilo): ControlloVigilo[] =>
  l.tipi.flatMap(g => g.controlli).filter(k => k.categorie.some(x => x.chiave === c.chiave));

/** La categoria della libreria con quella chiave */
export const categoriaDi = (l: LibreriaVigilo, chiave: string): CategoriaVigilo | undefined =>
  l.tipi.flatMap(g => g.categorie).find(c => c.chiave === chiave);

/** Come un settore propone una voce */
export const testoSettore = (s: { preselezionata: boolean }): string => (s.preselezionata ? 'preselezionato' : 'proposto, non spuntato');

/** "presso 3 dei 4 tenant avviati" */
export function testoUso(inUso: number, avviati: number): string {
  if (!avviati) return 'Nessun tenant ha ancora avviato Vigilo';
  if (avviati === 1) return inUso ? 'In uso presso l’unico tenant avviato' : 'L’unico tenant avviato non la usa';
  return inUso ? `In uso presso ${inUso} dei ${avviati} tenant avviati` : `Nessuno dei ${avviati} tenant avviati la usa`;
}
