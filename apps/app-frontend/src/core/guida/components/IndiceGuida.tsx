// src/core/guida/components/IndiceGuida.tsx
//
// L'indice della guida: un gruppo per la piattaforma e uno per ogni modulo,
// con i loro capitoli. Nella pagina le voci sono collegamenti; nel pannello
// del "?" mostrano il capitolo lì dentro.
import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@edg/ui';

import type { CapitoloLetto, GruppoGuida } from '../types';
import { percorsoCapitolo } from '../utils';

interface Props {
  gruppi: GruppoGuida[];
  attivo?: { gruppo: string; capitolo: string } | null;
  /** Clic su un capitolo */
  onScegli?: (gruppo: GruppoGuida, capitolo: CapitoloLetto) => void;
  /** Voci come collegamenti alla pagina della guida (altrimenti pulsanti) */
  collegamenti?: boolean;
  className?: string;
}

const VOCE = 'block w-full rounded-md px-2 py-1.5 text-left text-sm transition-colors pointer-coarse:py-2.5';

export const IndiceGuida: React.FC<Props> = ({ gruppi, attivo, onScegli, collegamenti, className }) => (
  <nav aria-label='Indice della guida' className={cn('space-y-5', className)}>
    {gruppi.map(g => (
      <div key={g.key}>
        <p className='mb-1 px-2 text-xs font-semibold uppercase tracking-wide text-text-secondary'>{g.nome}</p>
        <ul className='space-y-0.5'>
          {g.capitoli.map(c => {
            const qui = attivo?.gruppo === g.key && attivo.capitolo === c.id;
            const classi = cn(VOCE, qui ? 'bg-bg-selected font-medium text-text-title' : 'text-text-primary hover:bg-bg-hover');
            return (
              <li key={c.id}>
                {collegamenti ? (
                  <Link to={percorsoCapitolo(g.key, c.id)} onClick={() => onScegli?.(g, c)} className={classi} aria-current={qui ? 'page' : undefined}>
                    {c.titolo}
                  </Link>
                ) : (
                  <button type='button' onClick={() => onScegli?.(g, c)} className={classi} aria-current={qui ? 'true' : undefined}>
                    {c.titolo}
                    {c.descrizione && <span className='block text-xs font-normal text-text-secondary'>{c.descrizione}</span>}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    ))}
  </nav>
);
