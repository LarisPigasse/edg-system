// src/features/sistema/components/FiltriAssistenze.tsx
//
// Filtri della pagina Accessi assistiti (ADR085): stato, tenant, operatore EDG
// e periodo, su una riga. Componente controllato: il valore sta nell'indirizzo
// della pagina (AssistenzePage), qui solo i campi. Con "Solo aperti" il
// periodo si spegne: gli accessi aperti sono comunque di adesso.
import React, { useMemo } from 'react';
import { Button, Select, Tooltip, X, type SelectOption } from '@edg/ui';

import { PERIODI_ASSISTENZE } from '../constants/assistenze';
import type { FiltriAssistenze as SceltePossibili } from '../types/assistenza';

export interface ValoreFiltriAssistenze {
  soloAperti: boolean;
  /** '' = tutti */
  tenantId: string;
  /** '' = tutti */
  operatoreId: string;
  giorni: string;
}

interface Props {
  value: ValoreFiltriAssistenze;
  onChange: (parziale: Partial<ValoreFiltriAssistenze>) => void;
  onReset: () => void;
  /** Le scelte possibili (tenant e operatori presenti negli accessi) */
  scelte: SceltePossibili;
  /** true se qualche filtro è diverso dal predefinito: compare "Azzera filtri" */
  modificati: boolean;
}

const STATI: SelectOption[] = [
  { value: 'tutti', label: 'Tutti' },
  { value: 'aperti', label: 'Solo aperti' },
];

/** Le opzioni, con "tutti" in testa e il valore scelto anche se non è fra le scelte (link da altrove) */
const opzioni = (tutti: string, voci: SelectOption[], scelto: string): SelectOption[] => [
  { value: '', label: tutti },
  ...voci,
  ...(scelto && !voci.some(v => v.value === scelto) ? [{ value: scelto, label: `#${scelto}` }] : []),
];

const FiltriAssistenze: React.FC<Props> = ({ value, onChange, onReset, scelte, modificati }) => {
  const tenantOptions = useMemo(
    () => opzioni('Tutti i tenant', scelte.tenant.map(t => ({ value: String(t.id), label: t.nome })), value.tenantId),
    [scelte.tenant, value.tenantId]
  );
  const operatoreOptions = useMemo(
    () => opzioni('Tutti gli operatori', scelte.operatori.map(o => ({ value: String(o.id), label: o.nome })), value.operatoreId),
    [scelte.operatori, value.operatoreId]
  );

  return (
    // sul telefono due colonne (meno altezza), dai 640 px una riga che va a capo
    <div className='grid grid-cols-2 items-end gap-x-3 gap-y-4 sm:flex sm:flex-wrap sm:gap-4'>
      <div className='min-w-0 sm:w-36'>
        <Select label='Stato' options={STATI} value={value.soloAperti ? 'aperti' : 'tutti'} onValueChange={v => onChange({ soloAperti: v === 'aperti' })} />
      </div>
      <div className='min-w-0 sm:w-56'>
        <Select
          label='Tenant'
          placeholder='Tutti i tenant'
          options={tenantOptions}
          value={value.tenantId}
          onValueChange={v => onChange({ tenantId: v })}
          optionSize='sm'
        />
      </div>
      <div className='min-w-0 sm:w-56'>
        <Select
          label='Operatore EDG'
          placeholder='Tutti gli operatori'
          options={operatoreOptions}
          value={value.operatoreId}
          onValueChange={v => onChange({ operatoreId: v })}
          optionSize='sm'
        />
      </div>
      <div className='min-w-0 sm:w-48'>
        <Select
          label='Periodo'
          options={PERIODI_ASSISTENZE}
          value={value.giorni}
          onValueChange={v => onChange({ giorni: v })}
          disabled={value.soloAperti}
        />
      </div>
      {modificati && (
        <Tooltip content='Azzera filtri' side='bottom'>
          <Button variant='outline' onClick={onReset} className='col-span-2 justify-self-end sm:ml-auto' aria-label='Azzera filtri'>
            <X className='h-4 w-4' />
          </Button>
        </Tooltip>
      )}
    </div>
  );
};

export default FiltriAssistenze;
