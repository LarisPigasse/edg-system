// src/features/sistema/components/module-library/vigilo/CategorieLibreria.tsx
//
// Le categorie di un tipo di soggetto in una fascia sola (poco spazio in
// altezza): un'etichetta per categoria, con campi e contatori nel tooltip.
// Un clic apre il dettaglio con i controlli che le si applicano.
import React from 'react';
import { Tooltip, cn } from '@edg/ui';

import type { CategoriaVigilo } from '../../../types/vigilo';
import { IconaNome } from './IconaNome';

interface Props {
  categorie: CategoriaVigilo[];
  onApri: (c: CategoriaVigilo) => void;
}

export const CategorieLibreria: React.FC<Props> = ({ categorie, onApri }) => (
  <div className='flex flex-wrap items-center gap-2'>
    <span className='mr-1 text-xs font-semibold uppercase tracking-wide text-text-secondary'>Categorie</span>
    {categorie.map(c => (
      <Tooltip key={c.chiave} content={`Campi: ${c.testi.campi} · contatori: ${c.testi.contatori}`} side='bottom'>
        <button
          type='button'
          onClick={() => onApri(c)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md border border-border-default bg-bg-primary px-2 py-1 text-xs text-text-primary transition-colors',
            'hover:border-border-strong hover:bg-bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action-primary',
            c.ritirata && 'text-text-secondary line-through'
          )}
        >
          <IconaNome nome={c.icona} className='h-3.5 w-3.5 text-text-secondary' />
          {c.nome}
        </button>
      </Tooltip>
    ))}
  </div>
);
