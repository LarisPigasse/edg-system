// src/features/vigilo/components/soggetto/AssegnazioniSoggetto.tsx
//
// Per un mezzo: chi lo usa e chi l'ha usato. Per una persona: quali mezzi
// usa e ha usato. Prima le in corso, poi quelle che iniziano più avanti, poi
// le terminate. Con vigilo.write (2026-12-21): in alto "Assegna" (il pannello
// è della pagina, lo stesso del menu Azioni); dal menu della riga Termina
// (ultimo giorno d'uso), Modifica (date e note) ed Elimina (solo per gli
// errori: la conferma ricorda che per chi ha smesso si usa Termina).
import React, { useState } from 'react';
import { Alert, Badge, Button, CalendarX2, ConfirmModal, Pencil, Table, Trash2, UserPlus, type TableRowAction } from '@edg/ui';

import { useAssegnazioni } from '../../hooks/useAssegnazioni';
import { useModuloAssegnazione } from '../../hooks/useModuloAssegnazione';
import type { Assegnazione } from '../../types/soggetti';
import { futura, inCorsoIl, ordinaAssegnazioni, terminata } from '../../utils/assegnazioni';
import { giornoBreve, oggiLocale } from '../../utils/giorni';
import { TerminaAssegnazione } from '../assegnazioni/TerminaAssegnazione';

const icona = (I: typeof Pencil) => <I className='h-4 w-4' />;

interface Props {
  uuid: string;
  comePersona: boolean;
  /** vigilo.write e soggetto non archiviato */
  puoModificare: boolean;
  /** Cambia dopo un salvataggio del pannello della pagina: si rilegge */
  versione: number;
  onAssegna: () => void;
  onModifica: (a: Assegnazione) => void;
  /** Dopo Termina o Elimina: la pagina rilegge il riepilogo ("In uso a") */
  onCambiate: () => void;
}

export const AssegnazioniSoggetto: React.FC<Props> = ({ uuid, comePersona, puoModificare, versione, onAssegna, onModifica, onCambiate }) => {
  const a = useAssegnazioni(uuid, comePersona, versione);
  const m = useModuloAssegnazione();
  const [daTerminare, setDaTerminare] = useState<Assegnazione | null>(null);
  const [daEliminare, setDaEliminare] = useState<Assegnazione | null>(null);
  const oggi = oggiLocale();
  const chi = (x: Assegnazione) => (comePersona ? x.soggetto : x.persona);
  const ordinate = ordinaAssegnazioni(a.righe, oggi);

  const dopo = () => {
    a.ricarica();
    onCambiate();
  };

  const azioni = (x: Assegnazione): TableRowAction[] => [
    ...(!terminata(x, oggi) ? [{ id: 'termina', label: 'Termina', icon: icona(CalendarX2), onClick: () => setDaTerminare(x) }] : []),
    { id: 'modifica', label: 'Modifica', icon: icona(Pencil), onClick: () => onModifica(x) },
    { id: 'elimina', label: 'Elimina', icon: icona(Trash2), variant: 'danger' as const, onClick: () => setDaEliminare(x), divider: true },
  ];

  return (
    <div className='space-y-4'>
      {puoModificare && (
        <div className='flex justify-end'>
          <Button size='sm' leftIcon={<UserPlus className='h-4 w-4' />} onClick={onAssegna}>
            {comePersona ? 'Assegna un mezzo' : 'Assegna a una persona'}
          </Button>
        </div>
      )}
      {a.errore && (
        <Alert variant='danger' title='Impossibile leggere le assegnazioni'>
          {a.errore}
        </Alert>
      )}
      <Table
        data={ordinate}
        keyExtractor={x => x.uuid}
        isLoading={a.caricamento && a.righe.length === 0}
        emptyMessage={comePersona ? 'Nessun mezzo assegnato.' : 'Non è assegnato a nessuno.'}
        striped
        rowActions={puoModificare ? { enabled: true, actions: azioni } : undefined}
        columns={[
          {
            header: comePersona ? 'Mezzo' : 'Persona',
            accessor: x => (
              <span className='font-medium text-text-primary'>
                {chi(x)?.nome ?? '—'}
                {chi(x)?.identificativo && comePersona && <span className='ml-2 font-mono text-sm text-text-secondary'>{chi(x)?.identificativo}</span>}
              </span>
            ),
          },
          {
            header: 'Stato',
            accessor: x =>
              inCorsoIl(x, oggi) ? (
                <Badge variant='success'>In corso</Badge>
              ) : futura(x, oggi) ? (
                <Badge variant='info'>Da iniziare</Badge>
              ) : (
                <Badge>Terminata</Badge>
              ),
            className: 'w-32',
          },
          { header: 'Dal', accessor: x => <span className='whitespace-nowrap'>{giornoBreve(x.dal)}</span>, className: 'w-32' },
          {
            header: 'Al',
            accessor: x => (x.al ? <span className='whitespace-nowrap'>{giornoBreve(x.al)}</span> : <span className='text-text-secondary'>senza fine</span>),
            className: 'w-32',
          },
          {
            header: 'Note',
            accessor: x => (
              <span className='block max-w-72 truncate text-text-secondary' title={x.note ?? undefined}>
                {x.note ?? '—'}
              </span>
            ),
          },
        ]}
      />
      <TerminaAssegnazione assegnazione={daTerminare} onChiudi={() => setDaTerminare(null)} onSalvato={dopo} m={m} />
      <ConfirmModal
        isOpen={!!daEliminare}
        onClose={() => setDaEliminare(null)}
        onConfirm={async () => {
          if (daEliminare && (await m.elimina(daEliminare))) {
            setDaEliminare(null);
            dopo();
          }
        }}
        title='Eliminare l’assegnazione?'
        message={`${daEliminare?.soggetto?.nome ?? ''} a ${daEliminare?.persona?.nome ?? ''}: sparisce anche dalla storia. Serve per gli errori di inserimento; se ${
          daEliminare?.persona?.nome ?? 'la persona'
        } ha smesso di usare il mezzo, usa Termina.`}
        confirmText='Elimina'
        cancelText='Annulla'
        variant='danger'
        isLoading={m.inCorso}
        loadingText='Elimino…'
      />
    </div>
  );
};
