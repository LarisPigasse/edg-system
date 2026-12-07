// src/core/guida/components/RicercaGuida.tsx
//
// Il campo per cercare nella guida e i risultati: un compito per riga, con
// il capitolo, il gruppo e un pezzo del testo.
import React from 'react';
import { Link } from 'react-router-dom';
import { Search } from '@edg/ui';

import { RICERCA_MINIMO } from '../constants';
import type { RisultatoGuida } from '../types';
import { paroleDi, percorsoCapitolo } from '../utils';

export const CampoRicercaGuida: React.FC<{ valore: string; onCambia: (v: string) => void; className?: string }> = ({ valore, onCambia, className }) => (
  <label className={className ?? 'relative block w-full'}>
    <span className='sr-only'>Cerca nella guida</span>
    <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary' aria-hidden />
    <input
      type='search'
      value={valore}
      onChange={e => onCambia(e.target.value)}
      placeholder='Cerca nella guida…'
      maxLength={128}
      className='h-10 w-full rounded-lg border border-border-default bg-bg-primary pl-9 pr-3 text-sm text-text-primary placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-action-primary pointer-coarse:h-12'
    />
  </label>
);

export const RisultatiGuida: React.FC<{ domanda: string; risultati: RisultatoGuida[]; onScegli?: () => void }> = ({ domanda, risultati, onScegli }) => {
  if (!paroleDi(domanda).length)
    return <p className='text-sm text-text-secondary'>Scrivi almeno {RICERCA_MINIMO} lettere.</p>;
  if (!risultati.length)
    return <p className='text-sm text-text-secondary'>Niente nella guida per “{domanda.trim()}”: prova con un'altra parola.</p>;
  return (
    <div className='space-y-2'>
      <p className='text-sm text-text-secondary'>
        {risultati.length === 1 ? '1 risultato' : `${risultati.length} risultati`} per “{domanda.trim()}”
      </p>
      <ul className='divide-y divide-border-thin rounded-lg border border-border-thin'>
        {risultati.map(r => (
          <li key={`${r.gruppo.key}/${r.capitolo.id}/${r.sezione?.id ?? ''}`}>
            <Link
              to={percorsoCapitolo(r.gruppo.key, r.capitolo.id, r.sezione?.id)}
              onClick={onScegli}
              className='block px-4 py-3 transition-colors hover:bg-bg-hover focus-visible:bg-bg-hover focus-visible:outline-none'
            >
              <span className='block text-sm font-semibold text-text-title'>{r.sezione?.titolo ?? r.capitolo.titolo}</span>
              <span className='block text-xs text-text-secondary'>
                {r.gruppo.nome}
                {r.sezione ? ` › ${r.capitolo.titolo}` : ''}
              </span>
              {r.estratto && <span className='mt-1 line-clamp-2 block text-sm text-text-primary'>{r.estratto}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};
