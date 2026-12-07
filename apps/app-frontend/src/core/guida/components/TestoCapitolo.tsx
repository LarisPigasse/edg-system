// src/core/guida/components/TestoCapitolo.tsx
//
// Il testo di un capitolo: l'introduzione, l'elenco dei compiti ("In questo
// capitolo", se sono più di uno) e le sezioni. Uguale nella pagina della
// guida e nel pannello del "?".
import React from 'react';
import { Markdown, type MarkdownProps } from '@edg/ui';

import type { CapitoloLetto } from '../types';
import { percorsoDaLink } from '../utils';

interface Props {
  capitolo: CapitoloLetto;
  /** Clic su un compito dell'elenco */
  onSezione: (id: string) => void;
  onLink?: MarkdownProps['onLink'];
  prefissoId?: string;
}

export const TestoCapitolo: React.FC<Props> = ({ capitolo, onSezione, onLink, prefissoId = '' }) => (
  <div className='space-y-6'>
    {capitolo.introduzione.length > 0 && <Markdown blocchi={capitolo.introduzione} percorso={percorsoDaLink} onLink={onLink} prefissoId={prefissoId} />}

    {capitolo.sezioni.length > 1 && (
      <nav aria-label='In questo capitolo' className='rounded-lg border border-border-thin bg-bg-secondary/40 px-4 py-3'>
        <p className='mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary'>In questo capitolo</p>
        <ul className='grid gap-x-6 gap-y-1 sm:grid-cols-2'>
          {capitolo.sezioni.map(s => (
            <li key={s.id}>
              <button
                type='button'
                onClick={() => onSezione(s.id)}
                className='py-0.5 text-left text-sm text-text-link hover:text-text-link-hover hover:underline pointer-coarse:py-2'
              >
                {s.titolo}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    )}

    <Markdown blocchi={capitolo.sezioni.flatMap(s => s.blocchi)} percorso={percorsoDaLink} onLink={onLink} prefissoId={prefissoId} />
  </div>
);
