// src/core/attivita/components/TabellaAttivita.tsx
//
// Le attività in tabella (ADR133): quando, chi, che cosa, tipo, modulo. Un
// accesso non riuscito è nel colore dell'errore; l'assistenza EDG si
// riconosce dal tipo. Sul telefono ogni riga è una scheda (ADR131): che cosa
// in alto, il tipo sotto, poi quando, chi e modulo.
import React from 'react';
import { Badge, Table, cn, type TableColumn } from '@edg/ui';

import { useMyModules } from '../../modules';
import { TIPO_ATTIVITA } from '../constants';
import type { VoceAttivita } from '../types';
import { nomeModulo, quando } from '../utils';

interface Props {
  voci: VoceAttivita[];
  caricamento: boolean;
  vuoto: string;
}

export const TabellaAttivita: React.FC<Props> = ({ voci, caricamento, vuoto }) => {
  const { modules } = useMyModules();
  const nomi = new Map(modules.map(m => [m.key, m.name]));
  const colonne: TableColumn<VoceAttivita>[] = [
    { header: 'Quando', accessor: v => <span className='whitespace-nowrap tabular-nums text-text-secondary'>{quando(v.quando)}</span>, className: 'w-44', scheda: 'riga' },
    // un'email non va a capo a metà: la colonna prende la sua larghezza (sulla scheda può andare a capo)
    { header: 'Chi', accessor: v => <span className={cn('[overflow-wrap:anywhere]', v.edg && 'font-medium')}>{v.chi}</span>, scheda: 'riga' },
    {
      header: 'Che cosa',
      accessor: v => <span className={v.esito === 'successo' ? 'text-text-primary' : 'font-medium text-text-danger'}>{v.cosa}</span>,
      className: 'min-w-64 whitespace-normal',
      scheda: 'titolo',
    },
    {
      header: 'Tipo',
      accessor: v => <Badge variant={TIPO_ATTIVITA[v.tipo].variante} size='sm' text={TIPO_ATTIVITA[v.tipo].testo} className='rounded-lg whitespace-nowrap' />,
      scheda: 'stato',
    },
    { header: 'Modulo', accessor: v => <span className='text-text-secondary'>{nomeModulo(v.modulo, nomi)}</span>, scheda: 'riga' },
  ];
  return <Table data={voci} columns={colonne} keyExtractor={v => v.id} isLoading={caricamento && voci.length === 0} emptyMessage={vuoto} striped hoverable={false} />;
};
