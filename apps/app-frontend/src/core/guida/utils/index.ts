// src/core/guida/utils — regole della guida, senza React (ADR135)
import { matchPath } from 'react-router-dom';
import { leggiMarkdown, testoDeiBlocchi, type BloccoMarkdown } from '@edg/ui';

import { ESTRATTO, GUIDA_PATH, RICERCA_MINIMO, RICERCA_RISULTATI } from '../constants';
import type { CapitoloGuida, CapitoloLetto, GruppoGuida, RisultatoGuida, SezioneGuida } from '../types';

/** Senza maiuscole né accenti: "Modalità" e "modalita" si trovano a vicenda */
export const normalizza = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** Divide il testo di un capitolo nelle sue sezioni ("## …") */
export function leggiCapitolo(c: CapitoloGuida): CapitoloLetto {
  const blocchi = leggiMarkdown(c.testo);
  const introduzione: BloccoMarkdown[] = [];
  const sezioni: SezioneGuida[] = [];
  for (const b of blocchi) {
    if (b.t === 'titolo' && b.livello === 2) {
      sezioni.push({ id: b.id, titolo: b.testo, blocchi: [b], testo: '', cercabile: '' });
      continue;
    }
    if (sezioni.length) sezioni[sezioni.length - 1].blocchi.push(b);
    else introduzione.push(b);
  }
  for (const s of sezioni) {
    s.testo = testoDeiBlocchi(s.blocchi.slice(1));
    s.cercabile = normalizza(`${s.titolo}\n${s.testo}`);
  }
  return { ...c, introduzione, sezioni };
}

/** Il capitolo si vede con questi permessi? */
export const capitoloVisibile = (c: CapitoloGuida, hasPermission: (p: string) => boolean, permissions: readonly string[]): boolean =>
  (!c.permission || hasPermission(c.permission)) && (!c.quando || c.quando(permissions));

/** L'indirizzo di un capitolo nella pagina della guida, con la sezione se c'è */
export const percorsoCapitolo = (gruppo: string, capitolo?: string, sezione?: string): string =>
  `${GUIDA_PATH}${capitolo ? `/${gruppo}/${capitolo}` : ''}${sezione ? `#${sezione}` : ''}`;

/** Un collegamento della guida, 'guida:<gruppo>/<capitolo>#<sezione>' */
export interface LinkGuida {
  gruppo: string;
  capitolo: string;
  sezione?: string;
}

export function leggiLinkGuida(href: string): LinkGuida | null {
  const m = /^guida:([\w-]+)\/([\w-]+)(?:#([\w-]+))?$/.exec(href);
  return m ? { gruppo: m[1], capitolo: m[2], sezione: m[3] } : null;
}

/** I collegamenti del testo in indirizzi dell'applicazione */
export const percorsoDaLink = (href: string): string => {
  const g = leggiLinkGuida(href);
  return g ? percorsoCapitolo(g.gruppo, g.capitolo, g.sezione) : href;
};

/** Il capitolo dato da gruppo e id */
export function trovaCapitolo(gruppi: GruppoGuida[], gruppo?: string, capitolo?: string): { gruppo: GruppoGuida; capitolo: CapitoloLetto } | null {
  const g = gruppi.find(x => x.key === gruppo);
  const c = g?.capitoli.find(x => x.id === capitolo);
  return g && c ? { gruppo: g, capitolo: c } : null;
}

/** Il percorso completo di una pagina del capitolo (relativo alla base del modulo o assoluto) */
const percorsoPagina = (g: GruppoGuida, p: string) => (g.basePath ? `${g.basePath}${p ? `/${p}` : ''}` : p || '/');

/**
 * Il capitolo della pagina in cui si è, per il "?": il primo che la nomina.
 * Senza capitolo, il gruppo della pagina (il modulo o la piattaforma).
 */
export function capitoloDellaPagina(gruppi: GruppoGuida[], pathname: string): { gruppo: GruppoGuida | null; capitolo: CapitoloLetto | null } {
  for (const g of gruppi)
    for (const c of g.capitoli)
      if (c.pagine?.some(p => matchPath({ path: percorsoPagina(g, p), end: true }, pathname))) return { gruppo: g, capitolo: c };
  const delModulo = gruppi.find(g => g.basePath && (pathname === g.basePath || pathname.startsWith(`${g.basePath}/`)));
  return { gruppo: delModulo ?? gruppi.find(g => !g.basePath) ?? null, capitolo: null };
}

/** Il capitolo prima e dopo nell'ordine della guida */
export function viciniDi(gruppi: GruppoGuida[], gruppo: string, capitolo: string) {
  const tutti = gruppi.flatMap(g => g.capitoli.map(c => ({ gruppo: g, capitolo: c })));
  const i = tutti.findIndex(x => x.gruppo.key === gruppo && x.capitolo.id === capitolo);
  return { prima: i > 0 ? tutti[i - 1] : null, dopo: i >= 0 && i < tutti.length - 1 ? tutti[i + 1] : null };
}

/** Un pezzo di testo intorno alla prima parola trovata */
function estratto(testo: string, parole: string[]): string {
  const piatto = testo.replace(/\s+/g, ' ').trim();
  const norm = normalizza(piatto);
  const pos = Math.min(...parole.map(p => norm.indexOf(p)).filter(i => i >= 0), piatto.length);
  if (piatto.length <= ESTRATTO) return piatto;
  const inizio = Math.max(0, Math.min(pos - ESTRATTO / 4, piatto.length - ESTRATTO));
  const pezzo = piatto.slice(inizio, inizio + ESTRATTO);
  return `${inizio > 0 ? '…' : ''}${pezzo}${inizio + ESTRATTO < piatto.length ? '…' : ''}`;
}

/** Le parole della domanda (almeno 2 caratteri ciascuna) */
export const paroleDi = (domanda: string): string[] =>
  normalizza(domanda)
    .split(/[^a-z0-9]+/)
    .filter(p => p.length >= RICERCA_MINIMO);

/**
 * Cerca nella guida: un risultato per ogni sezione che contiene tutte le
 * parole; prima quelle che le hanno nel titolo, poi nell'ordine della guida.
 */
export function cercaNellaGuida(gruppi: GruppoGuida[], domanda: string): RisultatoGuida[] {
  const parole = paroleDi(domanda);
  if (!parole.length) return [];
  const risultati: { r: RisultatoGuida; peso: number; ordine: number }[] = [];
  let ordine = 0;
  for (const gruppo of gruppi)
    for (const capitolo of gruppo.capitoli) {
      const titoloCapitolo = normalizza(`${capitolo.titolo} ${capitolo.descrizione ?? ''}`);
      const intro = testoDeiBlocchi(capitolo.introduzione);
      const voci: { sezione?: SezioneGuida; titolo: string; cercabile: string; testo: string }[] = [
        { titolo: titoloCapitolo, cercabile: `${titoloCapitolo}\n${normalizza(intro)}`, testo: intro || capitolo.descrizione || '' },
        // una sezione si trova per quello che dice lei: il titolo del capitolo porta all'introduzione
        ...capitolo.sezioni.map(s => ({ sezione: s, titolo: normalizza(s.titolo), cercabile: s.cercabile, testo: s.testo })),
      ];
      for (const v of voci) {
        ordine++;
        if (!parole.every(p => v.cercabile.includes(p))) continue;
        // l'introduzione conta solo se dice qualcosa in più del titolo del capitolo
        if (!v.sezione && !parole.every(p => titoloCapitolo.includes(p)) && !intro) continue;
        const peso = parole.filter(p => v.titolo.includes(p)).length;
        risultati.push({ r: { gruppo, capitolo, sezione: v.sezione, estratto: estratto(v.testo, parole) }, peso, ordine });
      }
    }
  return risultati
    .sort((a, b) => b.peso - a.peso || a.ordine - b.ordine)
    .slice(0, RICERCA_RISULTATI)
    .map(x => x.r);
}
