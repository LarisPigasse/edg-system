// packages/ui/src/components/info/markdown/leggiMarkdown.ts
//
// Lettura di un Markdown ridotto, quello che serve ai testi delle applicazioni
// (es. la guida): titoli, paragrafi, elenchi (anche annidati), riquadri,
// tabelle, linee; in riga grassetto, corsivo, codice e collegamenti.
// Niente HTML: il risultato è una struttura che Markdown.tsx disegna con
// elementi React, quindi nessun rischio di codice nel testo.
//
// Riquadri: una citazione che comincia con [!nota], [!consiglio] o
// [!attenzione] (come su GitHub), con un titolo facoltativo dopo:
//   > [!consiglio] Dal telefono
//   > Il pulsante è in fondo alla pagina.
// Tabelle: la riga di separazione decide l'allineamento (--: a destra).

export type InlineMarkdown =
  | { t: 'testo'; v: string }
  | { t: 'forte'; c: InlineMarkdown[] }
  | { t: 'corsivo'; c: InlineMarkdown[] }
  | { t: 'codice'; v: string }
  | { t: 'link'; href: string; c: InlineMarkdown[] };

export type TipoRiquadro = 'nota' | 'consiglio' | 'attenzione';
export type Allineamento = 'sinistra' | 'centro' | 'destra';

export type BloccoMarkdown =
  | { t: 'titolo'; livello: 1 | 2 | 3 | 4; c: InlineMarkdown[]; testo: string; id: string }
  | { t: 'paragrafo'; c: InlineMarkdown[] }
  | { t: 'elenco'; ordinato: boolean; inizio: number; voci: BloccoMarkdown[][] }
  | { t: 'riquadro'; tipo: TipoRiquadro | null; titolo?: string; c: BloccoMarkdown[] }
  | { t: 'tabella'; allineamenti: Allineamento[]; intestazioni: InlineMarkdown[][]; righe: InlineMarkdown[][][] }
  | { t: 'linea' };

const TITOLO = /^(#{1,4})\s+(.+?)\s*#*\s*$/;
const LINEA = /^\s*(-{3,}|\*{3,}|_{3,})\s*$/;
const CITAZIONE = /^\s*>/;
const VOCE = /^(\s*)([-*+]|\d{1,4}[.)])\s+(.*)$/;
const SEPARATORE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
const RIQUADRO = /^\[!(nota|consiglio|attenzione)\]\s*(.*)$/i;
// grassetto, codice, collegamento, corsivo (solo con l'asterisco: il trattino
// basso compare nei nomi e farebbe danni)
const IN_RIGA = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*([^*\s](?:[^*]*?[^*\s])?)\*/g;

const rientro = (r: string) => r.length - r.trimStart().length;
const inizioBlocco = (r: string) => TITOLO.test(r) || LINEA.test(r) || CITAZIONE.test(r) || VOCE.test(r);

/** Un identificativo da un titolo: "Registrare un rifornimento" → "registrare-un-rifornimento" */
export function slugTitolo(testo: string): string {
  return testo
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Il testo in riga, senza segni */
export function leggiInRiga(s: string): InlineMarkdown[] {
  const out: InlineMarkdown[] = [];
  let ultimo = 0;
  for (const m of s.matchAll(IN_RIGA)) {
    const i = m.index ?? 0;
    if (i > ultimo) out.push({ t: 'testo', v: s.slice(ultimo, i) });
    if (m[1] !== undefined) out.push({ t: 'forte', c: leggiInRiga(m[1]) });
    else if (m[2] !== undefined) out.push({ t: 'codice', v: m[2] });
    else if (m[3] !== undefined) out.push({ t: 'link', href: m[4], c: leggiInRiga(m[3]) });
    else out.push({ t: 'corsivo', c: leggiInRiga(m[5]) });
    ultimo = i + m[0].length;
  }
  if (ultimo < s.length) out.push({ t: 'testo', v: s.slice(ultimo) });
  return out;
}

/** Il testo semplice di una riga (per cercare e per gli identificativi) */
export function testoInRiga(c: InlineMarkdown[]): string {
  return c.map(x => (x.t === 'testo' || x.t === 'codice' ? x.v : testoInRiga(x.c))).join('');
}

/** Il testo semplice di più blocchi, un blocco per riga */
export function testoDeiBlocchi(blocchi: BloccoMarkdown[]): string {
  return blocchi
    .map(b => {
      switch (b.t) {
        case 'titolo':
          return b.testo;
        case 'paragrafo':
          return testoInRiga(b.c);
        case 'elenco':
          return b.voci.map(testoDeiBlocchi).join('\n');
        case 'riquadro':
          return [b.titolo ?? '', testoDeiBlocchi(b.c)].filter(Boolean).join('\n');
        case 'tabella':
          return [b.intestazioni, ...b.righe].map(r => r.map(testoInRiga).join(' · ')).join('\n');
        default:
          return '';
      }
    })
    .filter(Boolean)
    .join('\n');
}

const celle = (r: string) =>
  r
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map(c => c.trim());

const allineamento = (c: string): Allineamento =>
  c.startsWith(':') && c.endsWith(':') ? 'centro' : c.endsWith(':') ? 'destra' : 'sinistra';

/** Un elenco che comincia alla riga i; restituisce il blocco e la riga dopo */
function elenco(righe: string[], i: number): [BloccoMarkdown, number] {
  const primo = VOCE.exec(righe[i])!;
  const base = primo[1].length;
  const ordinato = /\d/.test(primo[2]);
  const voci: BloccoMarkdown[][] = [];
  const stessoElenco = (r: string | undefined) => {
    const m = r === undefined ? null : VOCE.exec(r);
    return !!m && m[1].length === base && /\d/.test(m[2]) === ordinato;
  };
  while (i < righe.length) {
    // righe vuote fra due voci: l'elenco continua
    if (!righe[i].trim()) {
      let j = i + 1;
      while (j < righe.length && !righe[j].trim()) j++;
      if (!stessoElenco(righe[j])) break;
      i = j;
    }
    const m = VOCE.exec(righe[i]);
    if (!m || !stessoElenco(righe[i])) break;
    // dove comincia il testo della voce: le righe dopo si tolgono di tanto
    const colonna = m[0].length - m[3].length;
    const corpo = [m[3]];
    i++;
    while (i < righe.length) {
      const r = righe[i];
      if (!r.trim()) {
        // una riga vuota continua la voce solo se dopo c'è testo rientrato
        let j = i + 1;
        while (j < righe.length && !righe[j].trim()) j++;
        if (j < righe.length && rientro(righe[j]) > base) {
          corpo.push('');
          i++;
          continue;
        }
        break;
      }
      if (rientro(r) > base) corpo.push(r.slice(Math.min(rientro(r), colonna)));
      else if (!inizioBlocco(r)) corpo.push(r.trim()); // continuazione del testo della voce
      else break;
      i++;
    }
    voci.push(blocchi(corpo));
  }
  return [{ t: 'elenco', ordinato, inizio: ordinato ? parseInt(primo[2], 10) : 1, voci }, i];
}

function blocchi(righe: string[]): BloccoMarkdown[] {
  const out: BloccoMarkdown[] = [];
  let i = 0;
  while (i < righe.length) {
    const r = righe[i];
    if (!r.trim()) {
      i++;
      continue;
    }
    const titolo = TITOLO.exec(r);
    if (titolo) {
      const c = leggiInRiga(titolo[2]);
      const testo = testoInRiga(c);
      out.push({ t: 'titolo', livello: titolo[1].length as 1 | 2 | 3 | 4, c, testo, id: slugTitolo(testo) });
      i++;
      continue;
    }
    if (LINEA.test(r)) {
      out.push({ t: 'linea' });
      i++;
      continue;
    }
    if (CITAZIONE.test(r)) {
      const q: string[] = [];
      while (i < righe.length && CITAZIONE.test(righe[i])) q.push(righe[i++].replace(/^\s*>\s?/, ''));
      const tipo = RIQUADRO.exec(q[0].trim());
      if (tipo) q.shift();
      out.push({
        t: 'riquadro',
        tipo: tipo ? (tipo[1].toLowerCase() as TipoRiquadro) : null,
        titolo: tipo?.[2]?.trim() || undefined,
        c: blocchi(q),
      });
      continue;
    }
    if (r.trim().startsWith('|') && i + 1 < righe.length && SEPARATORE.test(righe[i + 1])) {
      const intestazioni = celle(r);
      const allineamenti = celle(righe[i + 1]).map(allineamento);
      i += 2;
      const righeTabella: InlineMarkdown[][][] = [];
      while (i < righe.length && righe[i].trim().startsWith('|')) {
        const valori = celle(righe[i++]);
        righeTabella.push(intestazioni.map((_, k) => leggiInRiga(valori[k] ?? '')));
      }
      out.push({ t: 'tabella', allineamenti: intestazioni.map((_, k) => allineamenti[k] ?? 'sinistra'), intestazioni: intestazioni.map(leggiInRiga), righe: righeTabella });
      continue;
    }
    if (VOCE.test(r)) {
      const [blocco, dopo] = elenco(righe, i);
      out.push(blocco);
      i = dopo;
      continue;
    }
    // paragrafo: le righe fino alla prima vuota o al primo blocco
    const p = [r.trim()];
    i++;
    while (i < righe.length && righe[i].trim() && !inizioBlocco(righe[i]) && !righe[i].trim().startsWith('|')) p.push(righe[i++].trim());
    out.push({ t: 'paragrafo', c: leggiInRiga(p.join(' ')) });
  }
  return out;
}

/** Legge un testo Markdown (ridotto) e ne dà i blocchi */
export function leggiMarkdown(testo: string): BloccoMarkdown[] {
  return blocchi(testo.replace(/\r\n?/g, '\n').split('\n'));
}
