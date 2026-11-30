// src/features/sistema/components/tenant/scheda/RiquadroUso.tsx
//
// Scheda del tenant (ADR117 fase 6) › Uso: che cosa fanno le persone del
// cliente nei moduli negli ultimi PERIODO_USO_PREDEFINITO giorni, un modulo
// per riga (numeri allineati a destra, intestazioni comprese). Il personale EDG
// in accesso assistito sta a parte: non è uso del cliente. "Dettaglio" apre la
// finestra Uso (per persona e con il periodo), "Attività" i Logs del tenant.
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Riquadro, Skeleton, relativeTime } from '@edg/ui';

import { ROUTES } from '../../../../../config';
import { PERIODO_USO_PREDEFINITO } from '../../../constants/uso';
import { useModuleOptions } from '../../../hooks/useModuleOptions';
import { useUsoTenant } from '../../../hooks/useUsoTenant';
import type { Tenant } from '../../../types';

interface Props {
  tenant: Tenant;
  onDettaglio: () => void;
}

const dataOra = (iso: string) => new Date(iso).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });

const Quando: React.FC<{ iso: string | null }> = ({ iso }) =>
  iso ? <span title={dataOra(iso)}>{relativeTime(iso)}</span> : <span className='text-text-secondary'>—</span>;

const RiquadroUso: React.FC<Props> = ({ tenant, onDettaglio }) => {
  const { uso, errore, caricamento } = useUsoTenant(tenant.id, PERIODO_USO_PREDEFINITO);
  const { getModuleName } = useModuleOptions();
  const navigate = useNavigate();

  const num = 'px-2 py-1.5 text-right tabular-nums';
  return (
    <Riquadro
      titolo='Uso'
      conteggio={uso ? uso.persone.length : undefined}
      accanto={`${uso ? (uso.persone.length === 1 ? 'persona' : 'persone') + ' · ' : ''}ultimi ${PERIODO_USO_PREDEFINITO} giorni`}
      azioni={
        <>
          <Button size='sm' variant='outline' onClick={onDettaglio}>
            Dettaglio
          </Button>
          <Button size='sm' variant='outline' onClick={() => navigate(`${ROUTES.SISTEMA_LOGS}?tenantId=${tenant.id}`)}>
            Attività
          </Button>
        </>
      }
    >
      {errore ? (
        <Alert variant='warning'>Uso non disponibile: {errore}</Alert>
      ) : !uso || caricamento ? (
        <Skeleton className='h-16 w-full' />
      ) : uso.moduli.length === 0 ? (
        <p className='text-sm text-text-secondary'>Nessun uso negli ultimi {PERIODO_USO_PREDEFINITO} giorni.</p>
      ) : (
        <div className='overflow-x-auto'>
          <table className='w-full text-sm'>
            <thead className='whitespace-nowrap text-xs text-text-secondary'>
              <tr className='border-b border-border-thin'>
                <th className='px-2 py-1.5 text-left font-medium'>Modulo</th>
                <th className={`${num} font-medium`}>Accessi</th>
                <th className={`${num} hidden font-medium sm:table-cell`}>Consultazioni</th>
                <th className={`${num} font-medium`}>Modifiche</th>
                <th className={`${num} font-medium`}>Persone</th>
                <th className='hidden px-2 py-1.5 text-left font-medium md:table-cell'>Ultimo uso</th>
              </tr>
            </thead>
            <tbody>
              {uso.moduli.map(m => (
                <tr key={m.modulo} className='border-b border-border-thin last:border-0'>
                  <td className='px-2 py-1.5'>{getModuleName(m.modulo)}</td>
                  <td className={num}>{m.accessi}</td>
                  <td className={`${num} hidden sm:table-cell`}>{m.consultazioni}</td>
                  <td className={num}>{m.modifiche}</td>
                  <td className={num}>{m.persone}</td>
                  <td className='hidden px-2 py-1.5 md:table-cell'>
                    <Quando iso={m.ultimoUso} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {uso && uso.assistenza.eventi > 0 && (
        <p className='mt-3 text-xs text-text-secondary'>
          Assistenza EDG nel periodo: {uso.assistenza.eventi} {uso.assistenza.eventi === 1 ? 'evento' : 'eventi'}
          {uso.assistenza.operatori.length > 0 && ` (${uso.assistenza.operatori.join(', ')})`} · ultimo <Quando iso={uso.assistenza.ultimo} />
        </p>
      )}
    </Riquadro>
  );
};

export default RiquadroUso;
