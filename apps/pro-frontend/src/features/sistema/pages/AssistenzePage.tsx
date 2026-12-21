// src/features/sistema/pages/AssistenzePage.tsx
//
// Accessi assistiti (ADR085): chi del personale EDG è entrato in quale tenant,
// perché e come è finita. Le sessioni aperte si possono chiudere da qui: la
// scheda assistita smette subito di funzionare.
// Filtri per stato, tenant, operatore EDG e periodo (FiltriAssistenze): stanno
// nell'indirizzo (?aperti=1&tenantId=&operatoreId=&giorni=), così il link
// "Tutti" della scheda del tenant arriva già filtrato e indietro ritrova la vista.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge, ConfirmModal, PageHeader, StatTile, Table, useToast, LogOut, type TableColumn } from '@edg/ui';

import { assistenzaApi } from '../api/assistenzaApi';
import FiltriAssistenze, { type ValoreFiltriAssistenze } from '../components/FiltriAssistenze';
import { LIMITE_ELENCO_ASSISTENZE, PERIODI_ASSISTENZE, PERIODO_ASSISTENZE_PREDEFINITO, PERIODO_TUTTO } from '../constants/assistenze';
import { MODO_LABEL, STATO_LABEL, formatDataOra } from '../utils/assistenza';
import type { Assistenza, FiltriAssistenze as SceltePossibili, StatoAssistenza } from '../types/assistenza';

const PERIODO_PREDEFINITO = String(PERIODO_ASSISTENZE_PREDEFINITO);

/** Un id dall'indirizzo: intero positivo, altrimenti '' (tutti) */
const idDa = (v: string | null): string => (v && /^[1-9]\d*$/.test(v) ? v : '');

/** I filtri letti dall'indirizzo; quello che non torna vale il predefinito */
const leggiFiltri = (p: URLSearchParams): ValoreFiltriAssistenze => {
  const giorni = p.get('giorni') ?? '';
  return {
    soloAperti: p.get('aperti') === '1',
    tenantId: idDa(p.get('tenantId')),
    operatoreId: idDa(p.get('operatoreId')),
    giorni: PERIODI_ASSISTENZE.some(o => o.value === giorni) ? giorni : PERIODO_PREDEFINITO,
  };
};

/** E il contrario: nell'indirizzo solo quello che non è predefinito */
const scriviFiltri = (f: ValoreFiltriAssistenze): Record<string, string> => ({
  ...(f.soloAperti ? { aperti: '1' } : {}),
  ...(f.tenantId ? { tenantId: f.tenantId } : {}),
  ...(f.operatoreId ? { operatoreId: f.operatoreId } : {}),
  ...(f.giorni !== PERIODO_PREDEFINITO ? { giorni: f.giorni } : {}),
});

const BADGE: Record<StatoAssistenza, 'success' | 'default' | 'warning'> = {
  aperta: 'success',
  uscita: 'default',
  scaduta: 'default',
  chiusa: 'warning',
};

const AssistenzePage: React.FC = () => {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const filtri = useMemo(() => leggiFiltri(params), [params]);
  const modificati = Object.keys(scriviFiltri(filtri)).length > 0;
  const cambiaFiltri = (parziale: Partial<ValoreFiltriAssistenze>) => setParams(scriviFiltri({ ...filtri, ...parziale }), { replace: true });
  const [scelte, setScelte] = useState<SceltePossibili>({ tenant: [], operatori: [] });
  const [righe, setRighe] = useState<Assistenza[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [daChiudere, setDaChiudere] = useState<Assistenza | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  const { soloAperti, tenantId, operatoreId, giorni } = filtri;
  const carica = useCallback(() => {
    setIsLoading(true);
    assistenzaApi
      .elenco(soloAperti, {
        tenantId: tenantId ? Number(tenantId) : undefined,
        operatoreId: operatoreId ? Number(operatoreId) : undefined,
        giorni: soloAperti || giorni === PERIODO_TUTTO ? undefined : Number(giorni),
        limit: LIMITE_ELENCO_ASSISTENZE,
      })
      .then(res => setRighe(res.data ?? []))
      .catch(err => toast?.danger({ title: 'Impossibile caricare gli accessi assistiti', description: (err as Error).message }))
      .finally(() => setIsLoading(false));
  }, [soloAperti, tenantId, operatoreId, giorni, toast]);

  useEffect(() => {
    carica();
  }, [carica]);

  // le scelte dei filtri: una volta, e di nuovo con Aggiorna
  const caricaScelte = useCallback(() => {
    assistenzaApi
      .filtri()
      .then(setScelte)
      .catch(() => setScelte({ tenant: [], operatori: [] }));
  }, []);
  useEffect(() => {
    caricaScelte();
  }, [caricaScelte]);

  const handleChiudi = async () => {
    if (!daChiudere) return;
    setIsClosing(true);
    try {
      await assistenzaApi.chiudi(daChiudere.id);
      toast?.({ title: 'Accesso assistito chiuso' });
      carica();
    } catch (err) {
      toast?.danger({ title: 'Errore nella chiusura', description: (err as Error).message });
    } finally {
      setIsClosing(false);
      setDaChiudere(null);
    }
  };

  const aperte = righe.filter(r => r.stato === 'aperta').length;

  const columns: TableColumn<Assistenza>[] = [
    {
      header: 'Operatore',
      scheda: 'titolo',
      accessor: item => (
        <div>
          <div className='text-text-primary'>{item.operatore?.nome ?? '—'}</div>
          <div className='text-xs text-text-secondary'>{item.operatore?.email}</div>
        </div>
      ),
    },
    { header: 'Tenant', scheda: 'riga', accessor: item => item.tenant?.nome ?? '—' },
    {
      header: 'Modalità',
      accessor: item => (
        <div>
          <div className='text-text-primary'>{MODO_LABEL[item.modo] ?? item.modo}</div>
          {item.perConto && (
            <div className='text-xs text-text-secondary' title={item.perConto.email}>
              come {item.perConto.nome}
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Motivo',
      accessor: item => (
        <span className='line-clamp-2 max-w-64' title={item.motivo}>
          {item.motivo}
        </span>
      ),
    },
    { header: 'Inizio', accessor: item => formatDataOra(item.inizio) },
    {
      header: 'Fine',
      accessor: item => (item.stato === 'aperta' ? `scade ${formatDataOra(item.scade)}` : formatDataOra(item.fine)),
    },
    { header: 'Stato', scheda: 'stato', accessor: item => <Badge variant={BADGE[item.stato]}>{STATO_LABEL[item.stato]}</Badge> },
  ];

  return (
    <div className='space-y-6'>
      <PageHeader
        title='Accessi assistiti'
        subtitle='Il personale EDG nei tenant dei clienti'
        onRefresh={() => {
          carica();
          caricaScelte();
        }}
        isLoading={isLoading}
        actions={<StatTile value={aperte} label='Aperti' />}
      />

      <FiltriAssistenze value={filtri} onChange={cambiaFiltri} onReset={() => setParams({}, { replace: true })} scelte={scelte} modificati={modificati} />

      <Table
        data={righe}
        columns={columns}
        keyExtractor={item => item.id}
        isLoading={isLoading}
        emptyMessage={soloAperti ? 'Nessun accesso assistito aperto' : 'Nessun accesso assistito con questi filtri'}
        striped
        hoverable
        rowActions={{
          enabled: true,
          actions: item =>
            item.stato === 'aperta'
              ? [
                  {
                    id: 'chiudi',
                    label: 'Chiudi',
                    icon: <LogOut className='w-4 h-4' />,
                    variant: 'danger',
                    onClick: () => setDaChiudere(item),
                  },
                ]
              : [],
        }}
      />

      {!isLoading && righe.length >= LIMITE_ELENCO_ASSISTENZE && (
        <p className='text-sm text-text-secondary'>
          Sono mostrati i {LIMITE_ELENCO_ASSISTENZE} accessi più recenti: restringi i filtri per vedere gli altri.
        </p>
      )}

      <ConfirmModal
        isOpen={!!daChiudere}
        onClose={() => setDaChiudere(null)}
        onConfirm={handleChiudi}
        isLoading={isClosing}
        title='Chiudi accesso assistito'
        message={`Chiudere l'accesso di ${daChiudere?.operatore?.nome ?? ''} nel tenant «${daChiudere?.tenant?.nome ?? ''}»? La sua scheda smette subito di funzionare.`}
        variant='danger'
        confirmText='Chiudi'
      />
    </div>
  );
};

export default AssistenzePage;
