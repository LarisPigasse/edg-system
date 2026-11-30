// src/features/sistema/pages/TenantSchedaPage.tsx
//
// Scheda del tenant (ADR117 fase 6): tutto quello che serve per farsi un'idea di
// un cliente, in una pagina. Titolo "Tenant › Nome", sotto stato, tipo,
// cliente, settore, lingua e chi lo segue; a destra "Vedi come il cliente"
// (accesso assistito), il menu ⋮ (Modifica, Moduli, segno demo per root) e il
// ritorno all'elenco: poche azioni, così il titolo resta largo anche a 1024 px.
// Poi i riquadri, su due colonne dai 1024 px: Moduli, Uso e Demo a sinistra,
// Account e Accessi assistiti a destra.
// Ogni riquadro legge da sé i suoi dati (components/tenant/scheda).
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ActionMenu,
  Alert,
  ArrowLeft,
  Badge,
  Button,
  ChevronRight,
  ConfirmModal,
  ExternalLink,
  PageHeader,
  Pencil,
  Presentation,
  Puzzle,
  Skeleton,
  Tooltip,
  useToast,
} from '@edg/ui';
import { useAuth } from '@edg/auth';

import { ROUTES } from '../../../config';
import { useOperatoriEdg } from '../../base/api/useOperatoriEdg';
import { authApi, segnaTenantDemo } from '../api/authApi';
import { useEdgClienti } from '../api/useEdgClienti';
import AssistenzaModal from '../components/AssistenzaModal';
import TenantFormModal from '../components/TenantFormModal';
import { TenantModulesModal, UsoTenantModal } from '../components/tenant';
import { RiquadroAccount, RiquadroAssistenze, RiquadroDemo, RiquadroModuli, RiquadroUso } from '../components/tenant/scheda';
import { TENANT_LOCALE_OPTIONS, type Tenant, type TenantInput } from '../types';

const Titolo: React.FC<{ nome: string }> = ({ nome }) => (
  <span className='inline-flex min-w-0 flex-wrap items-center gap-x-2'>
    Tenant
    <ChevronRight className='h-6 w-6 shrink-0 text-text-secondary' aria-hidden />
    <span className='text-text-primary'>{nome}</span>
  </span>
);

const TornaAllElenco: React.FC = () => {
  const navigate = useNavigate();
  return (
    <Tooltip content="Torna all'elenco dei tenant" side='bottom'>
      <Button variant='secondary' aria-label="Torna all'elenco dei tenant" onClick={() => navigate(ROUTES.SISTEMA_TENANT)}>
        <ArrowLeft className='h-5 w-5' />
      </Button>
    </Tooltip>
  );
};

const TenantSchedaPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const idTenant = Number(id);
  const toast = useToast();
  const { isRoot, hasPermission } = useAuth();
  const canManageModules = hasPermission('sistema.moduli');
  const canAssist = hasPermission('sistema.assistenza');
  const canLogs = hasPermission('sistema.logs');
  const canAccounts = hasPermission('sistema.account');

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [caricamento, setCaricamento] = useState(false);
  const [tutti, setTutti] = useState<Tenant[]>([]);
  // versioni: cambiano per far rileggere i riquadri dopo un'azione
  const [versione, setVersione] = useState(0);
  const [versioneAssistenze, setVersioneAssistenze] = useState(0);

  const [moduli, setModuli] = useState(false);
  const [assistenza, setAssistenza] = useState(false);
  const [usoAperto, setUsoAperto] = useState(false);
  const [modifica, setModifica] = useState(false);
  const [salvataggio, setSalvataggio] = useState(false);
  const [demo, setDemo] = useState(false);
  const [demoInCorso, setDemoInCorso] = useState(false);

  const { clienteName, settoreOfCliente, seguitoDaOfCliente } = useEdgClienti();
  const { operatoreName } = useOperatoriEdg();

  const leggi = useCallback(async () => {
    if (!Number.isInteger(idTenant) || idTenant <= 0) {
      setErrore('Tenant non valido');
      return;
    }
    setCaricamento(true);
    try {
      const res = await authApi.getResource<Tenant>('tenants', idTenant);
      setTenant(res.data ?? null);
      setErrore(res.data ? null : 'Tenant non trovato');
    } catch (err) {
      setErrore((err as Error).message);
    } finally {
      setCaricamento(false);
    }
  }, [idTenant]);

  useEffect(() => {
    void leggi();
  }, [leggi]);

  // gli altri tenant: nel modulo di modifica non si ripropongono i clienti già collegati
  useEffect(() => {
    authApi
      .listResource<Tenant>('tenants', { active: 'all', limit: 100 })
      .then(res => setTutti(res.data ?? []))
      .catch(() => setTutti([]));
  }, []);
  const takenClienti = useMemo(
    () => new Set(tutti.filter(t => t.clienteUuid && t.id !== idTenant).map(t => t.clienteUuid as string)),
    [tutti, idTenant]
  );

  const aggiorna = () => {
    void leggi();
    setVersione(v => v + 1);
    setVersioneAssistenze(v => v + 1);
  };

  const salva = async (form: TenantInput) => {
    if (!tenant) return;
    setSalvataggio(true);
    try {
      await authApi.updateResource<Tenant, TenantInput>('tenants', tenant.id, form);
      toast?.({ title: 'Tenant aggiornato' });
      setModifica(false);
      void leggi();
    } catch (err) {
      toast?.danger({ title: 'Tenant non aggiornato', description: (err as Error).message });
    } finally {
      setSalvataggio(false);
    }
  };

  const cambiaDemo = async () => {
    if (!tenant) return;
    const diventaDemo = !tenant.isDemo;
    setDemoInCorso(true);
    try {
      await segnaTenantDemo(tenant.id, diventaDemo);
      toast?.({ title: diventaDemo ? `"${tenant.name}" è ora un tenant demo` : `"${tenant.name}" non è più un tenant demo` });
      setDemo(false);
      void leggi();
    } catch (err) {
      toast?.danger({ title: 'Segno demo non cambiato', description: (err as Error).message });
    } finally {
      setDemoInCorso(false);
    }
  };

  if (errore && !tenant) {
    return (
      <div className='space-y-6'>
        <PageHeader title='Tenant' trailingActions={<TornaAllElenco />} />
        <Alert variant='danger' title='Impossibile leggere il tenant'>
          {errore}
        </Alert>
      </div>
    );
  }
  if (!tenant) {
    return (
      <div className='space-y-4'>
        <Skeleton className='h-16 w-1/2' />
        <Skeleton className='h-48 w-full' />
      </div>
    );
  }

  const seguitoDa = seguitoDaOfCliente(tenant.clienteUuid);
  const lingua = TENANT_LOCALE_OPTIONS.find(o => o.value === tenant.defaultLocale)?.label ?? tenant.defaultLocale;
  const dettagli = [
    tenant.clienteUuid ? (clienteName(tenant.clienteUuid) ?? 'cliente non in anagrafica') : 'nessun cliente collegato',
    settoreOfCliente(tenant.clienteUuid),
    lingua,
    seguitoDa ? `seguito da ${operatoreName(seguitoDa) ?? '—'}` : null,
    tenant.slug,
  ].filter(Boolean);
  const puoEntrare = canAssist && tenant.isActive && !tenant.isSystem;
  const altro = isRoot && !tenant.isSystem && (tenant.isActive || tenant.isDemo);

  return (
    <div className='space-y-6'>
      <PageHeader
        title={<Titolo nome={tenant.name} />}
        subtitle={
          <span className='inline-flex flex-wrap items-center gap-x-2 gap-y-1'>
            <Badge variant={tenant.isActive ? 'success' : 'default'}>{tenant.isActive ? 'Attivo' : 'Disattivo'}</Badge>
            {tenant.isSystem && <Badge variant='info'>Sistema</Badge>}
            {tenant.isDemo && <Badge variant='warning'>Demo</Badge>}
            <span>{dettagli.join(' · ')}</span>
          </span>
        }
        onRefresh={aggiorna}
        isLoading={caricamento}
        actions={
          <div className='flex flex-wrap items-center gap-2'>
            {puoEntrare && (
              <Button size='sm' leftIcon={<ExternalLink className='h-4 w-4' />} onClick={() => setAssistenza(true)}>
                Vedi come il cliente
              </Button>
            )}
            <ActionMenu
              actions={[
                { id: 'modifica', label: 'Modifica', icon: <Pencil className='h-4 w-4' />, onClick: () => setModifica(true) },
                ...(canManageModules
                  ? [{ id: 'moduli', label: 'Moduli', icon: <Puzzle className='h-4 w-4' />, onClick: () => setModuli(true) }]
                  : []),
                ...(altro
                  ? [
                      {
                        id: 'demo',
                        label: tenant.isDemo ? 'Togli il segno demo' : 'Segna come demo',
                        icon: <Presentation className='h-4 w-4' />,
                        onClick: () => setDemo(true),
                      },
                    ]
                  : []),
              ]}
            />
          </div>
        }
        trailingActions={<TornaAllElenco />}
      />

      {/* due colonne dai 1024 px (meno scorrimento); sotto, un riquadro dopo l'altro */}
      <div className='grid items-start gap-6 lg:grid-cols-2'>
        <div className='min-w-0 space-y-6'>
          <RiquadroModuli tenant={tenant} versione={versione} onGestisci={canManageModules ? () => setModuli(true) : undefined} />
          {canLogs && <RiquadroUso tenant={tenant} onDettaglio={() => setUsoAperto(true)} />}
          <RiquadroDemo tenant={tenant} onFatta={() => setVersione(v => v + 1)} />
        </div>
        <div className='min-w-0 space-y-6'>
          {canAccounts && <RiquadroAccount tenant={tenant} />}
          {canAssist && !tenant.isSystem && <RiquadroAssistenze tenant={tenant} versione={versioneAssistenze} />}
        </div>
      </div>

      <TenantModulesModal
        isOpen={moduli}
        onClose={() => {
          setModuli(false);
          setVersione(v => v + 1);
        }}
        tenant={tenant}
        settore={settoreOfCliente(tenant.clienteUuid)}
        seguitoDa={seguitoDa}
      />

      <AssistenzaModal
        tenant={assistenza ? tenant : null}
        onClose={() => setAssistenza(false)}
        onAperta={() => setVersioneAssistenze(v => v + 1)}
      />

      <UsoTenantModal tenant={usoAperto ? tenant : null} onClose={() => setUsoAperto(false)} />

      <TenantFormModal isOpen={modifica} onClose={() => setModifica(false)} onSave={salva} isSaving={salvataggio} item={tenant} takenClienti={takenClienti} />

      <ConfirmModal
        isOpen={demo}
        onClose={() => setDemo(false)}
        onConfirm={cambiaDemo}
        isLoading={demoInCorso}
        title={tenant.isDemo ? 'Togli il segno demo' : 'Segna come tenant demo'}
        message={
          tenant.isDemo
            ? `"${tenant.name}" tornerà un tenant normale: i suoi dati restano come sono, ma non si potranno più ricreare come demo.`
            : `"${tenant.name}" diventerà un tenant demo: root potrà ricrearne da capo i dati dei moduli per un settore, cancellando quelli che ci sono. Solo per tenant di dimostrazione, mai per un cliente vero.`
        }
        variant={tenant.isDemo ? 'default' : 'warning'}
        confirmText={tenant.isDemo ? 'Togli il segno' : 'Segna come demo'}
      />
    </div>
  );
};

export default TenantSchedaPage;
