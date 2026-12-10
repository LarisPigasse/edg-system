// src/features/sistema/pages/SituazioneModuloPage.tsx
//
// La situazione di un modulo presso i clienti: chi lo usa e come (prova,
// abbonamento a scadenza, senza scadenza, sospeso, scaduto), quando finisce,
// i giorni rimasti e i promemoria di scadenza mandati. Dalla riga si apre la
// scheda del tenant, dove si rinnova o si cambia l'attivazione.
// In cima i conteggi; i filtri (tipo, in scadenza entro) stanno nell'indirizzo.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Alert,
  ArrowLeft,
  Badge,
  Button,
  ChevronRight,
  PageHeader,
  Select,
  StatTile,
  Table,
  TableLink,
  Tooltip,
  type SelectOption,
  type TableColumn,
} from '@edg/ui';

import { ROUTES, schedaTenant } from '../../../config';
import { useOperatoriEdg } from '../../base/api/useOperatoriEdg';
import { getSituazioneModulo } from '../api/moduleApi';
import { useEdgClienti } from '../api/useEdgClienti';
import PromemoriaModal from '../components/situazione/PromemoriaModal';
import { ENTRO_OPZIONI, GIORNI_ATTENZIONE, GIORNI_URGENTE, TIPI_ATTIVAZIONE } from '../constants/situazioneModulo';
import type { RigaSituazione, SituazioneModulo, TipoAttivazione } from '../types/situazioneModulo';
import { descriviPromemoria } from '../utils/situazioneModulo';

const DATA = new Intl.DateTimeFormat('it-IT', { dateStyle: 'short' });
const data = (iso: string | null) => (iso ? DATA.format(new Date(iso)) : '—');

const TIPO_OPZIONI: SelectOption[] = [
  { value: '', label: 'Tutti i tipi' },
  ...(Object.keys(TIPI_ATTIVAZIONE) as TipoAttivazione[]).map(t => ({ value: t, label: TIPI_ATTIVAZIONE[t].label })),
];

/** "12 giorni" in arancio sotto 32, in rosso sotto 8 */
const Giorni: React.FC<{ r: RigaSituazione }> = ({ r }) => {
  if (r.giorniRimasti === null) return <span className='text-text-secondary'>—</span>;
  const g = r.giorniRimasti;
  const colore = g <= GIORNI_URGENTE ? 'text-text-danger font-semibold' : g <= GIORNI_ATTENZIONE ? 'text-text-warning font-medium' : 'text-text-primary';
  const testo = g <= 0 ? 'oggi' : `${g} ${g === 1 ? 'giorno' : 'giorni'}`;
  return (
    <span className={`tabular-nums ${colore}`} title={r.tipo === 'scaduto' ? 'Giorni all’eliminazione dei dati' : 'Giorni alla fine del periodo'}>
      {testo}
    </span>
  );
};

const Titolo: React.FC<{ nome: string }> = ({ nome }) => (
  <span className='inline-flex min-w-0 flex-wrap items-center gap-x-2'>
    Moduli
    <ChevronRight className='h-6 w-6 shrink-0 text-text-secondary' aria-hidden />
    <span className='text-text-primary'>{nome}</span>
  </span>
);

const SituazioneModuloPage: React.FC = () => {
  const { key = '' } = useParams<{ key: string }>();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [situazione, setSituazione] = useState<SituazioneModulo | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [caricamento, setCaricamento] = useState(false);
  const [promemoriaDi, setPromemoriaDi] = useState<RigaSituazione | null>(null);
  const { seguitoDaOfCliente } = useEdgClienti();
  const { operatoreName } = useOperatoriEdg();

  const leggi = useCallback(async () => {
    setCaricamento(true);
    try {
      setSituazione(await getSituazioneModulo(key));
      setErrore(null);
    } catch (e) {
      setErrore((e as Error).message);
    } finally {
      setCaricamento(false);
    }
  }, [key]);

  useEffect(() => {
    void leggi();
  }, [leggi]);

  const tipo = (params.get('tipo') ?? '') as TipoAttivazione | '';
  const entro = params.get('entro') ?? '';
  const cambia = (k: string, v: string) => {
    const p = new URLSearchParams(params);
    if (v) p.set(k, v);
    else p.delete(k);
    setParams(p, { replace: true });
  };

  const righe = useMemo(() => situazione?.righe ?? [], [situazione]);
  const conteggio = (t: TipoAttivazione) => righe.filter(r => r.tipo === t).length;
  const inScadenza = righe.filter(r => (r.tipo === 'prova' || r.tipo === 'abbonamento') && r.giorniRimasti !== null && r.giorniRimasti <= GIORNI_ATTENZIONE).length;
  const visibili = righe.filter(r => (!tipo || r.tipo === tipo) && (!entro || (r.giorniRimasti !== null && r.giorniRimasti <= Number(entro))));

  const seguitoDa = (r: RigaSituazione) => {
    const id = seguitoDaOfCliente(r.tenant.clienteUuid);
    return id ? (operatoreName(id) ?? '—') : '—';
  };

  const columns: TableColumn<RigaSituazione>[] = [
    {
      header: 'Tenant',
      accessor: r => (
        <span className='inline-flex flex-wrap items-center gap-x-2'>
          <TableLink onClick={() => navigate(schedaTenant(r.tenant.id))} title='Apri la scheda del tenant' className='font-medium'>
            {r.tenant.name}
          </TableLink>
          {r.tenant.isDemo && <Badge variant='warning'>Demo</Badge>}
          {!r.tenant.isActive && <Badge variant='default'>Disattivo</Badge>}
        </span>
      ),
      scheda: 'titolo',
    },
    { header: 'Tipo', accessor: r => <Badge variant={TIPI_ATTIVAZIONE[r.tipo].variant}>{TIPI_ATTIVAZIONE[r.tipo].label}</Badge>, scheda: 'stato' },
    { header: 'Seguito da', accessor: seguitoDa, scheda: 'dettaglio' },
    { header: 'Inizio', accessor: r => data(r.startsAt), scheda: 'dettaglio' },
    {
      header: 'Fine',
      accessor: r =>
        r.tipo === 'scaduto' ? (
          <span title={r.eliminazioneDati ? `Dati eliminati il ${data(r.eliminazioneDati)}` : undefined}>{data(r.endsAt ?? r.expiredAt)}</span>
        ) : (
          data(r.endsAt)
        ),
      scheda: 'riga',
    },
    { header: 'Rimasti', accessor: r => <Giorni r={r} />, align: 'right', scheda: 'riga' },
    {
      header: 'Promemoria',
      accessor: r =>
        r.promemoria.length === 0 ? (
          <span className='text-text-secondary'>—</span>
        ) : (
          <TableLink onClick={() => setPromemoriaDi(r)} title='Vedi i promemoria mandati'>
            {r.promemoria.length} · {descriviPromemoria(r.promemoria[0])}
            {r.promemoria.some(p => p.esito === 'fallito' || p.esito === 'parziale') && <span className='ml-1 text-text-danger'>!</span>}
          </TableLink>
        ),
      scheda: 'dettaglio',
      inScheda: r => r.promemoria.length > 0,
    },
  ];

  const nome = situazione?.modulo.name ?? key;

  return (
    <div className='space-y-6'>
      <PageHeader
        title={<Titolo nome={nome} />}
        subtitle={
          situazione
            ? `Chi usa ${nome} e fino a quando · in scadenza = entro ${GIORNI_ATTENZIONE} giorni · prova predefinita ${situazione.modulo.trialDays} giorni`
            : 'Chi usa il modulo e fino a quando'
        }
        onRefresh={() => void leggi()}
        isLoading={caricamento}
        actions={
          situazione && (
            <div className='flex flex-wrap items-center gap-2'>
              <StatTile value={conteggio('prova')} label='Prova' />
              <StatTile value={conteggio('abbonamento')} label='Abbonamento' />
              <StatTile value={conteggio('senza-scadenza')} label='Senza fine' />
              <StatTile value={conteggio('sospeso') + conteggio('scaduto')} label='Non attivi' />
              <StatTile value={inScadenza} label='In scadenza' tone={inScadenza > 0 ? 'warning' : 'default'} />
            </div>
          )
        }
        trailingActions={
          <Tooltip content='Torna ai moduli' side='bottom'>
            <Button variant='secondary' aria-label='Torna ai moduli' onClick={() => navigate(ROUTES.SISTEMA_MODULI)}>
              <ArrowLeft className='h-5 w-5' />
            </Button>
          </Tooltip>
        }
      />

      {errore && (
        <Alert variant='danger' title='Impossibile leggere la situazione del modulo'>
          {errore}
        </Alert>
      )}

      <div className='grid grid-cols-2 items-end gap-3 sm:flex sm:flex-wrap sm:gap-4'>
        <div className='min-w-0 sm:w-48'>
          <Select label='Tipo' options={TIPO_OPZIONI} value={tipo} onValueChange={v => cambia('tipo', v)} placeholder='Tutti i tipi' />
        </div>
        <div className='min-w-0 sm:w-48'>
          <Select label='In scadenza' options={ENTRO_OPZIONI} value={entro} onValueChange={v => cambia('entro', v)} placeholder='Qualunque scadenza' />
        </div>
      </div>

      <Table
        data={visibili}
        columns={columns}
        keyExtractor={r => r.tenant.id}
        isLoading={caricamento && !situazione}
        emptyMessage={righe.length ? 'Nessun cliente con questi filtri' : `${nome} non è attivato per nessun cliente`}
        striped
        hoverable
      />

      <PromemoriaModal riga={promemoriaDi} nomeModulo={nome} onClose={() => setPromemoriaDi(null)} />
    </div>
  );
};

export default SituazioneModuloPage;
