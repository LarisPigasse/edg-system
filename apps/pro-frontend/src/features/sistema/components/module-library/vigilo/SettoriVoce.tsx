// src/features/sistema/components/module-library/vigilo/SettoriVoce.tsx
//
// In quali settori sta una voce: un'icona per settore, sempre nella stessa
// posizione (le colonne della tabella restano allineate). Icona piena =
// preselezionata nella procedura di avvio; con il bordo = proposta ma non
// spuntata; posto vuoto = il settore non la propone.
import React from 'react';
import { Tooltip, cn } from '@edg/ui';

import type { SettoreDellaVoce, SettoreVigilo } from '../../../types/vigilo';
import { testoSettore } from '../../../utils/libreriaVigilo';
import { IconaNome } from './IconaNome';

interface Props {
  settori: SettoreVigilo[];
  della: SettoreDellaVoce[];
}

export const SettoriVoce: React.FC<Props> = ({ settori, della }) => (
  <span className='inline-flex items-center gap-1'>
    {settori.map(s => {
      const v = della.find(x => x.chiave === s.chiave);
      if (!v) return <span key={s.chiave} className='h-6 w-6' aria-hidden />;
      return (
        <Tooltip key={s.chiave} content={`${s.nome}: ${testoSettore(v)}`} side='top'>
          <span
            className={cn(
              'flex h-6 w-6 items-center justify-center rounded-md',
              v.preselezionata ? 'bg-bg-selected text-text-link' : 'border border-border-default text-text-secondary'
            )}
          >
            <IconaNome nome={s.icona} className='h-3.5 w-3.5' />
            <span className='sr-only'>
              {s.nome}: {testoSettore(v)}
            </span>
          </span>
        </Tooltip>
      );
    })}
  </span>
);
