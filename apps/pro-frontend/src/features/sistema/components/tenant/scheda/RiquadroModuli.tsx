// src/features/sistema/components/tenant/scheda/RiquadroModuli.tsx
//
// Scheda del tenant (ADR117 fase 6) › Moduli: i moduli attivati, con stato,
// periodo in parole e, per quelli che espongono i dati del tenant (fase 3), che
// cosa c'è dentro in una riga; per quelli che inviano da soli, se le email
// partono (root le sospende o le riprende, 2026-12-10). "Gestisci" apre la
// finestra Moduli di sempre.
import React, { useEffect } from 'react';
import { Badge, Button, Riquadro, Skeleton } from '@edg/ui';

import { useDatiModulo } from '../../../hooks/useDatiModulo';
import { useTenantModules } from '../../../hooks/useTenantModules';
import type { Tenant } from '../../../types';
import type { TenantModuleView } from '../../../types/modules';
import { descriviAttivazione } from '../../../utils/attivazioni';
import { dettagliRiepilogo, vociDati } from '../../../utils/datiModuli';
import { ACTIVATION_STATUS } from '../../../utils/moduleFormat';
import { InviiModulo, moduleDatiDef } from '../../module-data';

/** Voci dei dati per riga: le altre diventano "e altro" */
const MAX_VOCI = 3;

interface Props {
  tenant: Tenant;
  /** Cambia quando la finestra Moduli si chiude: si rilegge */
  versione: number;
  onGestisci?: () => void;
}

/** Che cosa c'è nel modulo, in una riga (solo moduli del registro dei dati) */
const RigaDati: React.FC<{ modulo: string; idTenant: number; children?: React.ReactNode }> = ({ modulo, idTenant, children }) => {
  const { riepilogo, errore } = useDatiModulo(modulo, idTenant);
  if (errore) return <p className='text-xs text-text-warning'>Dati non disponibili: {errore}</p>;
  if (!riepilogo) return <p className='text-xs text-text-secondary'>Dati: lettura…</p>;
  const righe = riepilogo.dati.reduce((a, r) => a + r.righe, 0);
  return (
    <>
      <p className='text-xs text-text-primary'>
        <span className='text-text-secondary'>Dati: </span>
        {righe > 0 ? vociDati(riepilogo.dati, { max: MAX_VOCI, accanto: dettagliRiepilogo(riepilogo) }) : 'nessuno'}
        {!riepilogo.avviato && <span className='text-text-secondary'> · non avviato</span>}
      </p>
      {/* gli invii automatici: solo a modulo avviato */}
      {riepilogo.avviato && children}
    </>
  );
};

const RigaModulo: React.FC<{ v: TenantModuleView; tenant: Tenant }> = ({ v, tenant }) => {
  const stato = v.activation ? ACTIVATION_STATUS[v.activation.status] : null;
  const def = moduleDatiDef(v.module.key);
  return (
    <li className='space-y-1 py-3 first:pt-0 last:pb-0'>
      <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
        <span className='font-medium text-text-primary'>{v.module.name}</span>
        {stato && <Badge variant={stato.variant}>{stato.label}</Badge>}
        {v.inForce && <span className='text-xs text-text-success'>● in vigore</span>}
      </div>
      <p className='text-sm text-text-secondary'>{descriviAttivazione(v)}</p>
      {def && (
        <RigaDati modulo={v.module.key} idTenant={tenant.id}>
          {def.invii && <InviiModulo modulo={v.module.key} nomeModulo={v.module.name} idTenant={tenant.id} nomeTenant={tenant.name} />}
        </RigaDati>
      )}
    </li>
  );
};

const RiquadroModuli: React.FC<Props> = ({ tenant, versione, onGestisci }) => {
  const { data, isLoading, refetch } = useTenantModules(tenant.id);
  useEffect(() => {
    if (versione > 0) void refetch();
  }, [versione, refetch]);

  const attivati = (data?.modules ?? []).filter(v => v.activation || v.inForce);
  const inVigore = attivati.filter(v => v.inForce).length;

  return (
    <Riquadro
      titolo='Moduli'
      conteggio={data ? inVigore : undefined}
      accanto={data ? 'in vigore' : undefined}
      azioni={
        onGestisci && (
          <Button size='sm' variant='outline' onClick={onGestisci}>
            Gestisci
          </Button>
        )
      }
    >
      {isLoading && !data ? (
        <Skeleton className='h-16 w-full' />
      ) : data?.tenant.allModules ? (
        <p className='text-sm text-text-secondary'>Tenant di sistema: tutti i moduli, sempre (dal codice).</p>
      ) : attivati.length === 0 ? (
        <p className='text-sm text-text-secondary'>Nessun modulo attivato.</p>
      ) : (
        <ul className='divide-y divide-border-thin'>
          {attivati.map(v => (
            <RigaModulo key={v.module.key} v={v} tenant={tenant} />
          ))}
        </ul>
      )}
    </Riquadro>
  );
};

export default RiquadroModuli;
