// src/features/sistema/pages/ArchivioLogPage.tsx
//
// Archivio dei log (ADR137), solo root. Il giorno 1 di ogni mese log-service
// archivia i mesi interi oltre la conservazione di ogni tenant in un file
// .jsonl.gz per tenant e mese e li toglie dal database. Qui: quando gira il
// prossimo giro e com'è andato l'ultimo, "Archivia ora", e i file con
// Scarica ed Elimina. I file si consultano fuori dalla piattaforma: niente
// ricaricamento nel database.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Archive,
  ArrowLeft,
  Button,
  ChevronRight,
  ConfirmModal,
  Download,
  PageHeader,
  Select,
  StatTile,
  Table,
  Tooltip,
  Trash2,
  useToast,
  type SelectOption,
  type TableColumn,
} from '@edg/ui';

import { ROUTES } from '../../../config';
import { authApi } from '../api/authApi';
import { archiviaOra, eliminaArchivio, leggiArchivio, scaricaArchivio } from '../api/archivioLogApi';
import type { Tenant } from '../types';
import type { SchedaArchivio, StatoArchivio } from '../types/archivioLog';

/** Ogni quanto si ricontrolla un giro in corso */
const CONTROLLO_MS = 2048;

const numero = new Intl.NumberFormat('it-IT');
const MESE = new Intl.DateTimeFormat('it-IT', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const DATA_ORA = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const DATA = new Intl.DateTimeFormat('it-IT', { dateStyle: 'short' });

const nomeMese = (mese: string) => MESE.format(new Date(`${mese}-01T00:00:00Z`));
const dimensione = (b: number) => (b < 1024 * 1024 ? `${numero.format(Math.max(1, Math.round(b / 1024)))} kB` : `${(b / 1024 / 1024).toLocaleString('it-IT', { maximumFractionDigits: 1 })} MB`);
const chiave = (s: SchedaArchivio) => `${s.tenant}/${s.mese}`;

const Titolo: React.FC = () => (
  <span className='inline-flex min-w-0 flex-wrap items-center gap-x-2'>
    Logs
    <ChevronRight className='h-6 w-6 shrink-0 text-text-secondary' aria-hidden />
    <span className='text-text-primary'>Archivio</span>
  </span>
);

const ArchivioLogPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [stato, setStato] = useState<StatoArchivio | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [caricamento, setCaricamento] = useState(false);
  const [tenant, setTenant] = useState<Tenant[]>([]);
  const [filtroTenant, setFiltroTenant] = useState('');
  const [filtroAnno, setFiltroAnno] = useState('');
  const [daEliminare, setDaEliminare] = useState<SchedaArchivio | null>(null);
  const [eliminazione, setEliminazione] = useState(false);
  const [avvio, setAvvio] = useState(false);
  const controllo = useRef<ReturnType<typeof setTimeout> | null>(null);

  const leggi = useCallback(async (): Promise<StatoArchivio | null> => {
    setCaricamento(true);
    try {
      const s = await leggiArchivio();
      setStato(s);
      setErrore(null);
      return s;
    } catch (e) {
      setErrore((e as Error).message);
      return null;
    } finally {
      setCaricamento(false);
    }
  }, []);

  useEffect(() => {
    void leggi();
    authApi
      .listResource<Tenant>('tenants', { active: 'all', limit: 100 })
      .then(r => setTenant(r.data ?? []))
      .catch(() => setTenant([]));
    return () => {
      if (controllo.current) clearTimeout(controllo.current);
    };
  }, [leggi]);

  /** Mentre un giro è in corso si ricontrolla; alla fine il toast con l'esito */
  const segui = useCallback(() => {
    controllo.current = setTimeout(async () => {
      const s = await leggi();
      if (s?.inCorso) return segui();
      if (s?.ultimo) {
        if (s.ultimo.riuscito) toast?.({ title: 'Archiviazione completata', description: s.ultimo.messaggio ?? undefined });
        else toast?.danger({ title: 'Archiviazione non riuscita', description: s.ultimo.messaggio ?? undefined });
      }
    }, CONTROLLO_MS);
  }, [leggi, toast]);

  useEffect(() => {
    if (stato?.inCorso && !controllo.current) segui();
  }, [stato?.inCorso, segui]);

  const archivia = async () => {
    setAvvio(true);
    try {
      await archiviaOra();
      toast?.({ title: 'Archiviazione avviata', description: 'Si archiviano i mesi interi oltre la conservazione di ogni tenant.' });
      setStato(s => (s ? { ...s, inCorso: true } : s));
      segui();
    } catch (e) {
      toast?.danger({ title: 'Archiviazione non avviata', description: (e as Error).message });
    } finally {
      setAvvio(false);
    }
  };

  const nomeTenant = useCallback(
    (t: SchedaArchivio['tenant']) => (t === 'piattaforma' ? 'Piattaforma (senza tenant)' : (tenant.find(x => x.id === t)?.name ?? `Tenant #${t} (eliminato)`)),
    [tenant]
  );

  const file = useMemo(() => stato?.file ?? [], [stato]);
  const tenantOptions: SelectOption[] = useMemo(() => {
    const chiavi = [...new Set(file.map(f => String(f.tenant)))];
    return [
      { value: '', label: 'Tutti i tenant' },
      ...chiavi.map(k => ({ value: k, label: nomeTenant(k === 'piattaforma' ? 'piattaforma' : Number(k)) })).sort((a, b) => a.label.localeCompare(b.label, 'it')),
    ];
  }, [file, nomeTenant]);
  const annoOptions: SelectOption[] = useMemo(
    () => [{ value: '', label: 'Tutti gli anni' }, ...[...new Set(file.map(f => f.mese.slice(0, 4)))].sort().reverse().map(a => ({ value: a, label: a }))],
    [file]
  );
  const righe = file.filter(f => (!filtroTenant || String(f.tenant) === filtroTenant) && (!filtroAnno || f.mese.startsWith(filtroAnno)));
  const eventi = righe.reduce((a, f) => a + f.eventi, 0);
  const byte = righe.reduce((a, f) => a + f.byte, 0);

  const elimina = async () => {
    if (!daEliminare) return;
    setEliminazione(true);
    try {
      await eliminaArchivio(daEliminare);
      toast?.({ title: 'Archivio eliminato', description: `${nomeTenant(daEliminare.tenant)}, ${nomeMese(daEliminare.mese)}` });
      setDaEliminare(null);
      void leggi();
    } catch (e) {
      toast?.danger({ title: 'Archivio non eliminato', description: (e as Error).message });
    } finally {
      setEliminazione(false);
    }
  };

  const scarica = (s: SchedaArchivio) =>
    scaricaArchivio(s).catch(e => toast?.danger({ title: 'Archivio non scaricato', description: (e as Error).message }));

  const columns: TableColumn<SchedaArchivio>[] = [
    { header: 'Tenant', accessor: s => nomeTenant(s.tenant), scheda: 'titolo' },
    { header: 'Mese', accessor: s => nomeMese(s.mese), scheda: 'riga' },
    { header: 'Eventi', accessor: s => numero.format(s.eventi), align: 'right', scheda: 'riga' },
    { header: 'Dimensione', accessor: s => dimensione(s.byte), align: 'right', scheda: 'riga' },
    {
      header: 'Creato il',
      accessor: s => <span title={s.aggiornatoIl !== s.creatoIl ? `aggiornato il ${DATA_ORA.format(new Date(s.aggiornatoIl))}` : undefined}>{DATA.format(new Date(s.creatoIl))}</span>,
      scheda: 'dettaglio',
    },
  ];

  const conservazione = stato?.conservazione;
  const ultimo = stato?.ultimo;

  return (
    <div className='space-y-6'>
      <PageHeader
        title={<Titolo />}
        subtitle={
          stato ? (
            <span>
              Prossimo giro {DATA_ORA.format(new Date(stato.prossima))}
              {conservazione && ` · si conservano ${conservazione.predefinito} giorni`}
            </span>
          ) : (
            'I mesi interi oltre la conservazione di ogni tenant, un file per tenant e mese'
          )
        }
        onRefresh={() => void leggi()}
        isLoading={caricamento}
        actions={
          <div className='flex flex-wrap items-center gap-2'>
            <StatTile value={righe.length} label='File' />
            <StatTile value={numero.format(eventi)} label='Eventi' />
            <StatTile value={dimensione(byte)} label='Spazio' />
            <Button size='sm' leftIcon={<Archive className='h-4 w-4' />} onClick={() => void archivia()} isLoading={avvio || !!stato?.inCorso} loadingText='Archiviazione…'>
              Archivia ora
            </Button>
          </div>
        }
        trailingActions={
          <Tooltip content='Torna ai Logs' side='bottom'>
            <Button variant='secondary' aria-label='Torna ai Logs' onClick={() => navigate(ROUTES.SISTEMA_LOGS)}>
              <ArrowLeft className='h-5 w-5' />
            </Button>
          </Tooltip>
        }
      />

      {errore && (
        <Alert variant='danger' title='Impossibile leggere l’archivio'>
          {errore}
        </Alert>
      )}
      {ultimo && !ultimo.riuscito && (
        <Alert variant='warning' title={`Ultimo giro non riuscito (${DATA_ORA.format(new Date(ultimo.quando))})`}>
          {ultimo.messaggio}
        </Alert>
      )}

      <div className='grid grid-cols-2 items-end gap-3 sm:flex sm:flex-wrap sm:gap-4'>
        <div className='min-w-0 sm:w-64'>
          <Select label='Tenant' options={tenantOptions} value={filtroTenant} onValueChange={setFiltroTenant} placeholder='Tutti i tenant' optionSize='sm' />
        </div>
        <div className='min-w-0 sm:w-40'>
          <Select label='Anno' options={annoOptions} value={filtroAnno} onValueChange={setFiltroAnno} placeholder='Tutti gli anni' />
        </div>
        {ultimo?.riuscito && (
          <p className='col-span-2 text-sm text-text-secondary sm:ml-auto sm:self-center'>
            Ultimo giro {DATA_ORA.format(new Date(ultimo.quando))}: {ultimo.messaggio}
          </p>
        )}
      </div>

      <Table
        data={righe}
        columns={columns}
        keyExtractor={chiave}
        isLoading={caricamento && !stato}
        emptyMessage={file.length ? 'Nessun archivio con questi filtri' : 'L’archivio è vuoto: i log sono tutti nel database'}
        striped
        hoverable
        rowActions={{
          enabled: true,
          actions: s => [
            { id: 'scarica', label: 'Scarica', icon: <Download className='h-4 w-4' />, onClick: () => void scarica(s) },
            { id: 'elimina', label: 'Elimina', icon: <Trash2 className='h-4 w-4' />, variant: 'danger', onClick: () => setDaEliminare(s) },
          ],
        }}
      />

      <ConfirmModal
        isOpen={!!daEliminare}
        onClose={() => setDaEliminare(null)}
        onConfirm={() => void elimina()}
        isLoading={eliminazione}
        title='Eliminare questo archivio?'
        message={
          daEliminare
            ? `${nomeTenant(daEliminare.tenant)}, ${nomeMese(daEliminare.mese)}: ${numero.format(daEliminare.eventi)} eventi. Non sono più nel database, quindi con il file spariscono per sempre. Resta solo la traccia dell'eliminazione nei Logs.`
            : ''
        }
        confirmText='Elimina'
        variant='danger'
      />
    </div>
  );
};

export default ArchivioLogPage;
