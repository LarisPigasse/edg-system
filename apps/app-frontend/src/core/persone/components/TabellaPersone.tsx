// src/core/persone/components/TabellaPersone.tsx
//
// Le persone del cliente (ADR136): nome con l'email sotto, ruolo, ultimo
// accesso; sul telefono ogni riga è una scheda (ADR131). Il menu della riga:
// Modifica, Nuova password, Chiudi sessioni, Disattiva/Riattiva, Elimina
// (solo se mai usato). Sulla propria riga solo Modifica.
import React from 'react';
import { Badge, KeyRound, LogOut, Pencil, Play, Power, Table, Trash2, type TableColumn, type TableRowAction } from '@edg/ui';

import type { Persona } from '../types';
import { nomePersona, nomeRuolo, quandoAccesso } from '../utils';

const icona = (I: typeof Pencil) => <I className='h-4 w-4' />;

const colonne: TableColumn<Persona>[] = [
  {
    header: 'Persona',
    scheda: 'titolo',
    accessor: p => (
      <span className='flex min-w-0 flex-col'>
        <span className='flex min-w-0 items-center gap-2'>
          <span className={p.attivo ? 'truncate font-medium text-text-primary' : 'truncate font-medium text-text-secondary'}>{nomePersona(p)}</span>
          {p.tu && <Badge variant='info'>tu</Badge>}
          {!p.attivo && <Badge variant='default'>disattivato</Badge>}
        </span>
        {nomePersona(p) !== p.email && <span className='truncate text-xs text-text-secondary'>{p.email}</span>}
      </span>
    ),
  },
  { header: 'Ruolo', scheda: 'riga', accessor: p => nomeRuolo(p.ruolo?.nome) },
  {
    header: 'Ultimo accesso',
    scheda: 'riga',
    accessor: p => <span className={p.ultimoAccesso ? 'whitespace-nowrap' : 'whitespace-nowrap text-text-secondary'}>{quandoAccesso(p.ultimoAccesso)}</span>,
  },
];

interface Props {
  persone: Persona[];
  caricamento: boolean;
  onModifica: (p: Persona) => void;
  onPassword: (p: Persona) => void;
  onChiudiSessioni: (p: Persona) => void;
  onAttivo: (p: Persona, attivo: boolean) => void;
  onElimina: (p: Persona) => void;
}

export const TabellaPersone: React.FC<Props> = ({ persone, caricamento, onModifica, onPassword, onChiudiSessioni, onAttivo, onElimina }) => {
  const azioni = (p: Persona): TableRowAction[] => {
    const modifica: TableRowAction = { id: 'modifica', label: 'Modifica', icon: icona(Pencil), onClick: () => onModifica(p) };
    if (p.tu) return [modifica];
    return [
      modifica,
      { id: 'password', label: 'Nuova password', icon: icona(KeyRound), onClick: () => onPassword(p) },
      ...(p.attivo ? [{ id: 'sessioni', label: 'Chiudi le sessioni', icon: icona(LogOut), onClick: () => onChiudiSessioni(p) }] : []),
      p.attivo
        ? { id: 'disattiva', label: 'Disattiva', icon: icona(Power), onClick: () => onAttivo(p, false), divider: true }
        : { id: 'riattiva', label: 'Riattiva', icon: icona(Play), onClick: () => onAttivo(p, true), divider: true },
      ...(p.eliminabile ? [{ id: 'elimina', label: 'Elimina', icon: icona(Trash2), variant: 'danger' as const, onClick: () => onElimina(p) }] : []),
    ];
  };

  return (
    <Table
      data={persone}
      columns={colonne}
      keyExtractor={p => p.uuid}
      isLoading={caricamento && persone.length === 0}
      emptyMessage='Nessun account.'
      striped
      hoverable
      onRowClick={onModifica}
      rowActions={{ enabled: true, actions: azioni }}
    />
  );
};
