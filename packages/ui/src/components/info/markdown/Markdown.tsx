// packages/ui/src/components/info/markdown/Markdown.tsx
//
// Disegna un testo Markdown ridotto (leggiMarkdown.ts) con gli stili del design
// system: pensato per testi da leggere, come la guida delle applicazioni.
// I collegamenti interni ('/…') passano dal router; quelli esterni si aprono
// in una nuova scheda; gli altri (es. 'guida:vigilo/soggetti') li traduce
// `percorso`. `onLink` permette di intercettarli (es. restare in un pannello).
import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';

import { cn } from '../../../utils';
import { AlertTriangle, CheckCircle, Info } from '../../../utils/icons';
import { leggiMarkdown, type Allineamento, type BloccoMarkdown, type InlineMarkdown, type TipoRiquadro } from './leggiMarkdown';

export interface MarkdownProps {
  /** Il testo; in alternativa i blocchi già letti */
  testo?: string;
  blocchi?: BloccoMarkdown[];
  /** Traduce un collegamento in un indirizzo dell'applicazione (es. 'guida:…' → '/guida/…') */
  percorso?: (href: string) => string;
  /** Clic su un collegamento interno; `evento.preventDefault()` per restare dove si è */
  onLink?: (href: string, evento: React.MouseEvent<HTMLAnchorElement>) => void;
  /** Prefisso degli identificativi dei titoli (due testi nella stessa pagina) */
  prefissoId?: string;
  className?: string;
}

const RIQUADRI: Record<TipoRiquadro, { icona: React.ComponentType<{ className?: string }>; colori: string; testo: string }> = {
  nota: { icona: Info, colori: 'bg-modal-info-bg', testo: 'text-modal-info-text' },
  consiglio: { icona: CheckCircle, colori: 'bg-modal-success-bg', testo: 'text-modal-success-text' },
  attenzione: { icona: AlertTriangle, colori: 'bg-modal-warning-bg', testo: 'text-modal-warning-text' },
};

const ALLINEA: Record<Allineamento, string> = { sinistra: 'text-left', centro: 'text-center', destra: 'text-right' };

// distanza dall'header quando si scorre fino a un titolo
const SCORRI = 'scroll-mt-[calc(var(--edg-header-h,4rem)+1rem)]';

const esterno = (href: string) => /^(https?:|mailto:|tel:)/i.test(href);

interface Contesto {
  percorso?: MarkdownProps['percorso'];
  onLink?: MarkdownProps['onLink'];
  prefissoId: string;
}

const InRiga: React.FC<{ c: InlineMarkdown[]; x: Contesto }> = ({ c, x }) => (
  <>
    {c.map((p, i) => {
      switch (p.t) {
        case 'testo':
          return <React.Fragment key={i}>{p.v}</React.Fragment>;
        case 'forte':
          return (
            <strong key={i} className='font-semibold'>
              <InRiga c={p.c} x={x} />
            </strong>
          );
        case 'corsivo':
          return (
            <em key={i}>
              <InRiga c={p.c} x={x} />
            </em>
          );
        case 'codice':
          return (
            <code key={i} className='rounded bg-bg-secondary px-1 py-0.5 font-mono text-[0.875em]'>
              {p.v}
            </code>
          );
        case 'link': {
          const classi = 'text-text-link underline underline-offset-2 hover:text-text-link-hover';
          if (esterno(p.href))
            return (
              <a key={i} href={p.href} target='_blank' rel='noopener noreferrer' className={classi}>
                <InRiga c={p.c} x={x} />
              </a>
            );
          return (
            <Link key={i} to={x.percorso ? x.percorso(p.href) : p.href} onClick={e => x.onLink?.(p.href, e)} className={classi}>
              <InRiga c={p.c} x={x} />
            </Link>
          );
        }
      }
    })}
  </>
);

const TITOLI = {
  1: 'mt-8 mb-3 text-2xl font-semibold text-text-title',
  2: 'mt-8 mb-2 text-lg font-semibold text-text-title',
  3: 'mt-6 mb-2 text-base font-semibold text-text-title',
  4: 'mt-4 mb-1 text-sm font-semibold text-text-title',
} as const;

const Blocchi: React.FC<{ blocchi: BloccoMarkdown[]; x: Contesto; stretti?: boolean }> = ({ blocchi, x, stretti }) => (
  <>
    {blocchi.map((b, i) => {
      switch (b.t) {
        case 'titolo': {
          const Tag = `h${b.livello}` as 'h1' | 'h2' | 'h3' | 'h4';
          return (
            <Tag key={i} id={`${x.prefissoId}${b.id}`} className={cn(TITOLI[b.livello], SCORRI, 'first:mt-0')}>
              <InRiga c={b.c} x={x} />
            </Tag>
          );
        }
        case 'paragrafo':
          // dentro una voce d'elenco niente margini: la voce resta compatta
          return (
            <p key={i} className={stretti ? 'my-1 first:mt-0 last:mb-0' : 'my-3 first:mt-0 last:mb-0'}>
              <InRiga c={b.c} x={x} />
            </p>
          );
        case 'elenco': {
          const Tag = b.ordinato ? 'ol' : 'ul';
          return (
            <Tag
              key={i}
              start={b.ordinato && b.inizio !== 1 ? b.inizio : undefined}
              className={cn('my-3 space-y-1 pl-6 first:mt-0 last:mb-0 marker:text-text-secondary', b.ordinato ? 'list-decimal' : 'list-disc')}
            >
              {b.voci.map((v, k) => (
                <li key={k} className='pl-1'>
                  <Blocchi blocchi={v} x={x} stretti />
                </li>
              ))}
            </Tag>
          );
        }
        case 'riquadro': {
          if (!b.tipo)
            return (
              <blockquote key={i} className='my-4 border-l-2 border-border-thin pl-4 text-text-secondary first:mt-0 last:mb-0'>
                <Blocchi blocchi={b.c} x={x} />
              </blockquote>
            );
          const { icona: Icona, colori, testo } = RIQUADRI[b.tipo];
          return (
            <div key={i} className={cn('my-4 flex gap-3 rounded-lg border border-border-thin p-4 first:mt-0 last:mb-0', colori)}>
              <Icona className={cn('mt-0.5 h-5 w-5 shrink-0', testo)} />
              <div className={cn('min-w-0 flex-1', testo)}>
                {b.titolo && <p className='mb-1 font-semibold'>{b.titolo}</p>}
                <Blocchi blocchi={b.c} x={x} stretti />
              </div>
            </div>
          );
        }
        case 'tabella':
          return (
            <div key={i} className='my-4 overflow-x-auto first:mt-0 last:mb-0'>
              <table className='w-full border-collapse text-sm'>
                <thead>
                  <tr className='border-b border-border-thin'>
                    {b.intestazioni.map((h, k) => (
                      <th key={k} className={cn('px-3 py-2 font-semibold first:pl-0', ALLINEA[b.allineamenti[k]])}>
                        <InRiga c={h} x={x} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.righe.map((r, k) => (
                    <tr key={k} className='border-b border-border-thin last:border-0'>
                      {r.map((c, j) => (
                        <td key={j} className={cn('px-3 py-2 align-top first:pl-0', ALLINEA[b.allineamenti[j]])}>
                          <InRiga c={c} x={x} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        case 'linea':
          return <hr key={i} className='my-6 border-border-thin' />;
      }
    })}
  </>
);

const Markdown: React.FC<MarkdownProps> = ({ testo, blocchi, percorso, onLink, prefissoId = '', className }) => {
  const letti = useMemo(() => blocchi ?? leggiMarkdown(testo ?? ''), [blocchi, testo]);
  return (
    <div className={cn('text-sm leading-6 text-text-primary', className)}>
      <Blocchi blocchi={letti} x={{ percorso, onLink, prefissoId }} />
    </div>
  );
};

export default Markdown;
