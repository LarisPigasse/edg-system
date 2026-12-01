// src/features/sistema/components/module-library/vigilo/SettoriLibreria.tsx
//
// I settori della libreria come riquadri compatti, uno per settore, con quante
// categorie e quanti controlli propone e quanti tenant lo hanno applicato.
// Un clic filtra la pagina su quel settore, un secondo clic toglie il filtro.
// Descrizione e "sempre proposto" stanno nel tooltip: i riquadri restano bassi.
import React from 'react';
import { Tooltip, cn } from '@edg/ui';

import type { SettoreVigilo } from '../../../types/vigilo';
import { IconaNome } from './IconaNome';

interface Props {
  settori: SettoreVigilo[];
  scelto: string | null;
  tenantAvviati: number;
  onScegli: (chiave: string | null) => void;
}

const plurale = (n: number, uno: string, tanti: string) => `${n} ${n === 1 ? uno : tanti}`;

export const SettoriLibreria: React.FC<Props> = ({ settori, scelto, tenantAvviati, onScegli }) => (
  <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5' role='group' aria-label='Filtra per settore'>
    {settori.map(s => {
      const attivo = scelto === s.chiave;
      const scheda = (
        <button
          type='button'
          aria-pressed={attivo}
          onClick={() => onScegli(attivo ? null : s.chiave)}
          className={cn(
            'flex h-full w-full min-w-0 items-start gap-3 rounded-lg border-2 bg-bg-primary p-3 text-left transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action-primary',
            attivo ? 'border-action-primary' : 'border-border-default hover:border-border-strong'
          )}
        >
          <span className={cn('hidden shrink-0 rounded-lg p-2 sm:inline-flex lg:hidden xl:inline-flex', attivo ? 'bg-bg-selected text-text-link' : 'bg-bg-secondary text-text-secondary')}>
            <IconaNome nome={s.icona} className='h-5 w-5' />
          </span>
          <span className='min-w-0'>
            <span className='block text-sm font-semibold leading-snug text-text-primary'>{s.nome}</span>
            <span className='block text-xs tabular-nums text-text-secondary'>
              {plurale(s.controlli, 'controllo', 'controlli')} · {plurale(s.categorie, 'categoria', 'categorie')}
            </span>
            {tenantAvviati > 0 && (
              <span className='hidden text-xs tabular-nums text-text-secondary sm:block'>
                {s.tenant ? `applicato da ${plurale(s.tenant, 'tenant', 'tenant')}` : 'non applicato'}
              </span>
            )}
          </span>
        </button>
      );
      const spiegazione = [s.descrizione, s.sempreProposto && 'Sempre proposto nella procedura di avvio.'].filter(Boolean).join(' ');
      return spiegazione ? (
        <Tooltip key={s.chiave} content={spiegazione} side='bottom'>
          {scheda}
        </Tooltip>
      ) : (
        <React.Fragment key={s.chiave}>{scheda}</React.Fragment>
      );
    })}
  </div>
);
