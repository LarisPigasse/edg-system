// src/core/attivita/components/FiltriAttivita.tsx
//
// I filtri delle attività (ADR133): ricerca, tipo (segmenti), persona,
// modulo (solo con più di un modulo: con uno solo non serve) e periodo; "Azzera filtri" quando ce n'è uno attivo. Vanno a capo su schermi
// stretti; con il dito i segmenti sono più alti (ADR132).
import React from 'react';
import { Search, Select, cn } from '@edg/ui';

import { useMyModules } from '../../modules';
import { FILTRI_TIPO, PERIODI, PIATTAFORMA, TUTTE_LE_PERSONE, TUTTI_I_MODULI } from '../constants';
import type { StatoAttivita } from '../hooks/useAttivita';
import type { Periodo } from '../types';

export const FiltriAttivita: React.FC<{ a: StatoAttivita }> = ({ a }) => {
  const { modules } = useMyModules();
  const moduli = [...modules].sort((x, y) => x.name.localeCompare(y.name, 'it'));
  return (
    <div className='flex flex-wrap items-end gap-3'>
      <label className='relative block w-full sm:w-72'>
        <span className='sr-only'>Cerca</span>
        <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary' aria-hidden />
        <input
          type='search'
          value={a.cerca}
          onChange={e => a.setCerca(e.target.value)}
          placeholder='Cerca nelle attività…'
          maxLength={128}
          className='h-10 w-full rounded-lg border border-border-default bg-bg-primary pl-9 pr-3 text-sm text-text-primary placeholder:text-text-placeholder focus:outline-none focus:ring-2 focus:ring-action-primary pointer-coarse:h-12'
        />
      </label>
      <div className='flex h-10 items-center rounded-lg border border-border-default p-0.5 text-sm pointer-coarse:h-12' role='group' aria-label='Tipo'>
        {FILTRI_TIPO.map(t => (
          <button
            key={t.value}
            type='button'
            aria-pressed={a.filtri.tipo === t.value}
            onClick={() => a.imposta({ tipo: t.value })}
            className={cn(
              'h-full whitespace-nowrap rounded-md px-3 transition-colors',
              a.filtri.tipo === t.value ? 'bg-action-primary text-action-primary-text' : 'text-text-secondary hover:bg-bg-hover'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {a.persone.length > 0 && (
        <div className='w-full sm:w-64'>
          <Select
            optionSize='sm'
            label='Persona'
            value={a.filtri.persona ?? TUTTE_LE_PERSONE}
            onValueChange={v => a.imposta({ persona: v === TUTTE_LE_PERSONE ? undefined : v })}
            options={[{ value: TUTTE_LE_PERSONE, label: 'Tutte le persone' }, ...a.persone.map(p => ({ value: p, label: p }))]}
          />
        </div>
      )}
      {moduli.length > 1 && (
        <div className='w-full sm:w-48'>
          <Select
            optionSize='sm'
            label='Modulo'
            value={a.filtri.modulo ?? TUTTI_I_MODULI}
            onValueChange={v => a.imposta({ modulo: v === TUTTI_I_MODULI ? undefined : v })}
            options={[
              { value: TUTTI_I_MODULI, label: 'Tutti i moduli' },
              ...moduli.map(m => ({ value: m.key, label: m.name })),
              { value: PIATTAFORMA, label: 'Piattaforma (ingressi, account)' },
            ]}
          />
        </div>
      )}
      <div className='w-full sm:w-48'>
        <Select optionSize='sm' label='Periodo' value={a.filtri.periodo} onValueChange={v => a.imposta({ periodo: v as Periodo })} options={PERIODI} />
      </div>
      {a.filtriAttivi && (
        <button type='button' onClick={a.azzera} className='inline-flex h-10 items-center px-2 text-sm text-text-link hover:underline pointer-coarse:h-12'>
          Azzera filtri
        </button>
      )}
    </div>
  );
};
