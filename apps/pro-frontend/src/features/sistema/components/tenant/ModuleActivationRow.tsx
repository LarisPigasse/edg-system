// src/features/sistema/components/tenant/ModuleActivationRow.tsx
//
// Un modulo del catalogo visto da un tenant, come riquadro a tutta larghezza
// di TenantModulesModal (uno per riga): a sinistra stato dell'attivazione,
// periodo e se è in vigore adesso; a destra i dati del tenant nel modulo, se
// il modulo li espone. In fondo un'unica barra con tutte le azioni: quelle sui
// dati (demo, eliminazione: arrivano da DatiModulo nei due posti a sinistra) e
// quelle sull'attivazione a destra. Le azioni sull'attivazione arrivano al
// genitore come intenzioni ('trial', 'suspend', ...): qui non si chiama
// nessuna API.
import React, { useState } from 'react';
import { Badge, Button } from '@edg/ui';

import type { TenantModuleView } from '../../types/modules';
import { ACTIVATION_STATUS, MODULE_STATUS } from '../../utils/moduleFormat';
import { formatDate } from '../../utils/activationDates';
import { descriviAttivazione as describe } from '../../utils/attivazioni';
import { moduleConfigDef } from './config';
import { DatiModulo, moduleDatiDef } from '../module-data';

export type ModuleIntent = 'trial' | 'activate' | 'reactivate' | 'edit' | 'suspend';

interface ModuleActivationRowProps {
  view: TenantModuleView;
  /** Nomi delle dipendenze non in vigore per questo tenant ([] = tutte presenti) */
  missingDependencies: string[];
  onIntent: (intent: ModuleIntent, view: TenantModuleView) => void;
  /** Il tenant della finestra: serve ai dati del modulo (fase 3), se il modulo li espone */
  tenant?: { id: number; name: string; isDemo?: boolean } | null;
}

/** Perché un modulo con stato "valido" non è in vigore (inizio futuro o dipendenze) */
function notInForceReason(view: TenantModuleView, missing: string[]): string | null {
  const a = view.activation;
  if (view.inForce || !a || (a.status !== 'prova' && a.status !== 'attivo')) return null;
  if (new Date(a.startsAt) > new Date()) return `Non ancora in vigore: inizia il ${formatDate(a.startsAt)}`;
  if (missing.length > 0) return `Non in vigore: richiede ${missing.join(', ')}`;
  if (view.module.status === 'dismesso') return 'Non in vigore: modulo dismesso';
  if (view.module.status === 'sviluppo') return 'Non in vigore: modulo in sviluppo';
  return 'Non in vigore';
}

const ModuleActivationRow: React.FC<ModuleActivationRowProps> = ({ view, missingDependencies, onIntent, tenant }) => {
  const { module, activation } = view;
  // Ai clienti solo moduli disponibili (ADR062): né dismessi né in sviluppo
  const blockedBy =
    module.status === 'dismesso'
      ? 'Modulo dismesso'
      : module.status === 'sviluppo'
        ? 'In sviluppo: si potrà attivare quando sarà disponibile'
        : missingDependencies.length > 0
          ? `Richiede ${missingDependencies.join(', ')}`
          : null;
  const reason = notInForceReason(view, missingDependencies);
  const Summary = moduleConfigDef(module.key)?.Summary;

  const act = (intent: ModuleIntent) => () => onIntent(intent, view);
  const conDati = !!tenant && !!moduleDatiDef(module.key);
  // I due posti della barra dove DatiModulo mette i suoi pulsanti, in quest'ordine
  const [postoDemo, setPostoDemo] = useState<HTMLElement | null>(null);
  const [postoDati, setPostoDati] = useState<HTMLElement | null>(null);

  return (
    <div className='flex flex-col gap-3 rounded-lg border border-border-default px-4 py-3'>
      <div className={conDati ? 'grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-2' : ''}>
        <div className='min-w-0 space-y-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <span className='font-medium text-text-primary'>{module.name}</span>
            <code className='text-xs text-text-secondary'>{module.key}</code>
            {activation && (
              <Badge size='xs' variant={ACTIVATION_STATUS[activation.status].variant}>
                {ACTIVATION_STATUS[activation.status].label}
              </Badge>
            )}
            {module.status !== 'disponibile' && (
              <Badge size='xs' variant={MODULE_STATUS[module.status].variant}>
                {MODULE_STATUS[module.status].label}
              </Badge>
            )}
            {view.inForce && (
              <span className='inline-flex items-center gap-1 text-xs text-text-success'>
                <span className='h-2 w-2 rounded-full bg-action-success' /> In vigore
              </span>
            )}
          </div>
          <p className='text-sm text-text-secondary'>{describe(view)}</p>
          {reason && <p className='text-xs text-text-warning'>{reason}</p>}
          {!activation && blockedBy && <p className='text-xs text-text-warning'>{blockedBy}</p>}
          {/* Impostazioni del modulo in una riga (ADR087), es. chi prepara Vigilo */}
          {activation && Summary && (
            <p className='text-xs text-text-primary'>
              <Summary value={activation.config ?? {}} tenant={tenant} />
            </p>
          )}
          {activation?.notes && <p className='text-xs italic text-text-secondary'>{activation.notes}</p>}
        </div>
        {/* Dati del tenant nel modulo (fase 3, ADR117): anche senza attivazione, possono esserci */}
        {conDati && tenant && (
          <div className='min-w-0 md:border-l md:border-border-default md:pl-8'>
            <DatiModulo modulo={module.key} nomeModulo={module.name} tenant={tenant} azioniIn={{ demo: postoDemo, dati: postoDati }} />
          </div>
        )}
      </div>

      <div className='flex flex-wrap items-center gap-2 border-t border-border-default pt-3'>
        {/* Azioni sui dati: i posti restano vuoti (e invisibili) se il modulo non ne ha */}
        <div ref={setPostoDemo} className='contents' />
        <div ref={setPostoDati} className='contents' />
        <div className='ml-auto flex flex-wrap gap-2'>
          {!activation && (
            <>
              <Button size='sm' variant='outline' onClick={act('trial')} disabled={!!blockedBy}>
                Avvia prova
              </Button>
              <Button size='sm' variant='primary' onClick={act('activate')} disabled={!!blockedBy}>
                Attiva
              </Button>
            </>
          )}
          {activation?.status === 'prova' && (
            <Button size='sm' variant='primary' onClick={act('activate')} disabled={!!blockedBy}>
              Attiva
            </Button>
          )}
          {(activation?.status === 'sospeso' || activation?.status === 'scaduto') && (
            <Button size='sm' variant='primary' onClick={act('reactivate')} disabled={!!blockedBy}>
              Riattiva
            </Button>
          )}
          {activation && activation.status !== 'scaduto' && (
            <Button size='sm' variant='outline' onClick={act('edit')}>
              {activation.status === 'sospeso' ? 'Modifica' : 'Proroga / modifica'}
            </Button>
          )}
          {(activation?.status === 'prova' || activation?.status === 'attivo') && (
            <Button size='sm' variant='danger' onClick={act('suspend')}>
              Sospendi
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModuleActivationRow;
