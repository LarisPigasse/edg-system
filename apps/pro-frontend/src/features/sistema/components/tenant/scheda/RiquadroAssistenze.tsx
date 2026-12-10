// src/features/sistema/components/tenant/scheda/RiquadroAssistenze.tsx
//
// Scheda del tenant (ADR117 fase 6) › Accessi assistiti: gli ultimi
// ULTIMI_ACCESSI_SCHEDA ingressi del personale EDG in questo tenant (chi, quando,
// come, perché, com'è finita). "Tutti" apre la pagina degli accessi assistiti
// già filtrata sul tenant, su tutto l'archivio.
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Badge, Button, Riquadro, Skeleton } from '@edg/ui';

import { ROUTES } from '../../../../../config';
import { assistenzaApi } from '../../../api/assistenzaApi';
import { PERIODO_TUTTO, ULTIMI_ACCESSI_SCHEDA as ULTIMI_ACCESSI } from '../../../constants/assistenze';
import type { Tenant } from '../../../types';
import type { Assistenza, StatoAssistenza } from '../../../types/assistenza';
import { MODO_LABEL, STATO_LABEL, formatDataOra } from '../../../utils/assistenza';

const BADGE: Record<StatoAssistenza, 'success' | 'default' | 'warning'> = {
  aperta: 'success',
  uscita: 'default',
  scaduta: 'default',
  chiusa: 'warning',
};

interface Props {
  tenant: Tenant;
  /** Cambia dopo un nuovo accesso assistito: si rilegge */
  versione: number;
}

const RiquadroAssistenze: React.FC<Props> = ({ tenant, versione }) => {
  const navigate = useNavigate();
  const [righe, setRighe] = useState<Assistenza[] | null>(null);
  const [errore, setErrore] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    assistenzaApi
      .elenco(false, { tenantId: tenant.id, limit: ULTIMI_ACCESSI })
      .then(res => vivo && setRighe(res.data ?? []))
      .catch(err => vivo && setErrore((err as Error).message));
    return () => {
      vivo = false;
    };
  }, [tenant.id, versione]);

  const aperte = (righe ?? []).filter(r => r.stato === 'aperta').length;

  return (
    <Riquadro
      titolo='Accessi assistiti'
      accanto={righe ? (aperte > 0 ? `${aperte} ${aperte === 1 ? 'aperto' : 'aperti'} adesso` : `ultimi ${ULTIMI_ACCESSI}`) : undefined}
      azioni={
        righe && righe.length > 0 ? (
          <Button
            size='sm'
            variant='outline'
            onClick={() => navigate(`${ROUTES.SISTEMA_ASSISTENZE}?tenantId=${tenant.id}&giorni=${PERIODO_TUTTO}`)}
          >
            Tutti
          </Button>
        ) : undefined
      }
    >
      {errore ? (
        <Alert variant='warning'>Accessi non disponibili: {errore}</Alert>
      ) : !righe ? (
        <Skeleton className='h-16 w-full' />
      ) : righe.length === 0 ? (
        <p className='text-sm text-text-secondary'>Il personale EDG non è mai entrato in questo tenant.</p>
      ) : (
        <ul className='divide-y divide-border-thin text-sm'>
          {righe.map(r => (
            <li key={r.id} className='space-y-0.5 py-2 first:pt-0 last:pb-0'>
              <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
                <span className='font-medium text-text-primary'>{r.operatore?.nome ?? '—'}</span>
                <span className='text-xs text-text-secondary'>{formatDataOra(r.inizio)}</span>
                <span className='text-xs text-text-secondary'>
                  · {MODO_LABEL[r.modo] ?? r.modo}
                  {r.perConto && <span title={r.perConto.email}> come {r.perConto.nome}</span>}
                </span>
                <Badge variant={BADGE[r.stato]} className='ml-auto'>
                  {STATO_LABEL[r.stato]}
                </Badge>
              </div>
              <p className='line-clamp-2 text-text-secondary' title={r.motivo}>
                {r.motivo}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Riquadro>
  );
};

export default RiquadroAssistenze;
