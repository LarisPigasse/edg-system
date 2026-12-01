// src/features/sistema/components/module-library/vigilo/TabellaControlli.tsx
//
// I controlli di un tipo di soggetto, una riga ciascuno; un clic sulla riga
// apre il dettaglio. Le colonne si riducono con la finestra (LARGHEZZE_LIBRERIA):
// Controllo e In uso sempre, poi Settori, poi Codice e Cadenza, poi Natura e Versione.
// Numeri a destra, intestazione compresa (regola delle tabelle).
import React, { useMemo } from 'react';
import { Badge, Table, Tooltip, cn, useMediaQuery, type TableColumn } from '@edg/ui';

import { LARGHEZZE_LIBRERIA, NATURE_VIGILO } from '../../../constants/vigilo';
import type { ControlloVigilo, SettoreVigilo } from '../../../types/vigilo';
import { SettoriVoce } from './SettoriVoce';

interface Props {
  controlli: ControlloVigilo[];
  settori: SettoreVigilo[];
  onApri: (c: ControlloVigilo) => void;
}

/** Un'intestazione con la spiegazione nel tooltip */
const ConSpiegazione: React.FC<{ testo: string; spiegazione: string }> = ({ testo, spiegazione }) => (
  <Tooltip content={spiegazione} side='top'>
    <span className='cursor-help underline decoration-dotted underline-offset-4'>{testo}</span>
  </Tooltip>
);

export const TabellaControlli: React.FC<Props> = ({ controlli, settori, onApri }) => {
  const media = useMediaQuery(LARGHEZZE_LIBRERIA.media);
  const larga = useMediaQuery(LARGHEZZE_LIBRERIA.larga);
  const ampia = useMediaQuery(LARGHEZZE_LIBRERIA.ampia);

  const colonne = useMemo<TableColumn<ControlloVigilo>[]>(() => {
    const codice: TableColumn<ControlloVigilo> = {
      header: 'Codice',
      accessor: c => <span className='tabular-nums text-text-secondary'>{c.codice ?? '—'}</span>,
      className: 'w-16',
    };
    const nome: TableColumn<ControlloVigilo> = {
      header: 'Controllo',
      accessor: c => (
        <span className={cn('inline-flex min-w-0 max-w-full items-center gap-2', c.ritirato && 'text-text-secondary')}>
          <span className='truncate font-medium'>{c.nome}</span>
          {c.ritirato && <Badge variant='default' text='ritirato' />}
        </span>
      ),
    };
    const natura: TableColumn<ControlloVigilo> = { header: 'Natura', accessor: c => NATURE_VIGILO[c.natura] ?? c.natura, className: 'w-32' };
    const cadenza: TableColumn<ControlloVigilo> = { header: 'Cadenza', accessor: c => c.frasi.cadenza };
    const colSettori: TableColumn<ControlloVigilo> = {
      header: () => <ConSpiegazione testo='Settori' spiegazione='Icona piena: preselezionato nella procedura di avvio. Con il bordo: proposto, ma da spuntare.' />,
      accessor: c => <SettoriVoce settori={settori} della={c.settori} />,
      className: 'w-44',
    };
    const inUso: TableColumn<ControlloVigilo> = {
      header: () => <ConSpiegazione testo='In uso' spiegazione='Tenant che hanno questo controllo attivo, esclusi i tenant demo.' />,
      accessor: c => <span className={cn('tabular-nums', !c.inUso && 'text-text-secondary')}>{c.inUso}</span>,
      align: 'right',
      className: 'w-20',
    };
    const versione: TableColumn<ControlloVigilo> = {
      header: 'Versione',
      accessor: c =>
        c.novita ? (
          <Tooltip content={c.novita} side='left'>
            <span className='cursor-help tabular-nums underline decoration-dotted underline-offset-4'>{c.versione}</span>
          </Tooltip>
        ) : (
          <span className='tabular-nums'>{c.versione}</span>
        ),
      align: 'right',
      className: 'w-20',
    };
    if (ampia) return [codice, nome, natura, cadenza, colSettori, inUso, versione];
    if (larga) return [codice, nome, cadenza, colSettori, inUso];
    if (media) return [nome, colSettori, inUso];
    return [nome, inUso];
  }, [settori, media, larga, ampia]);

  return (
    <Table
      data={controlli}
      columns={colonne}
      keyExtractor={c => c.chiave}
      size='sm'
      fit
      hoverable
      onRowClick={onApri}
      emptyMessage='Nessun controllo con questi filtri'
    />
  );
};
