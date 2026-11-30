// src/features/sistema/pages/TenantPage.tsx
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PageHeader,
  Table,
  ConfirmModal,
  CreateAction,
  ExportPdfAction,
  Select,
  Badge,
  Puzzle,
  ExternalLink,
  Clock,
  ChartLine,
  Presentation,
  relativeTime,
  useToast,
  exportTableToPdf,
  type TableColumn,
} from '@edg/ui';
import { useAuth } from '@edg/auth';

import { authApi, segnaTenantDemo } from '../api/authApi';
import { TenantModulesModal, UsoTenantModal } from '../components/tenant';
import { useUltimoUso } from '../hooks/useUltimoUso';
import TenantFormModal from '../components/TenantFormModal';
import AssistenzaModal from '../components/AssistenzaModal';
import { useEdgClienti } from '../api/useEdgClienti';
import { useEntityCrud, type StatusFilter } from '../../../shared/hooks/useEntityCrud';
import { STATUS_FILTER_OPTIONS } from '../../../shared/constants';
import { TENANT_LOCALE_OPTIONS } from '../types';
import { ROUTES } from '../../../config';
import type { Tenant, TenantInput } from '../types';

const TenantPage: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('active');
  // ADR049-050: l'admin EDG crea e modifica i tenant, ma l'eliminazione resta a root
  const { isRoot, hasPermission } = useAuth();
  const canManageModules = hasPermission('sistema.moduli');
  // ADR085: accesso assistito nei tenant dei clienti (attivi, mai quello di sistema)
  const canAssist = hasPermission('sistema.assistenza');
  // Attività del tenant (fase 2 dei log, ADR117): la pagina Logs già filtrata
  const canLogs = hasPermission('sistema.logs');
  const navigate = useNavigate();
  const [usoOf, setUsoOf] = useState<Tenant | null>(null);
  const { ultimoUsoDi, ricarica: ricaricaUltimoUso } = useUltimoUso(canLogs);
  const [assistOf, setAssistOf] = useState<Tenant | null>(null);
  // Moduli del tenant (ADR048): finestra larga sopra la lista
  const [modulesOf, setModulesOf] = useState<Tenant | null>(null);
  // Segno "tenant demo" (ADR117 fase 4): solo root, con conferma
  const toast = useToast();
  const [demoOf, setDemoOf] = useState<Tenant | null>(null);
  const [demoInCorso, setDemoInCorso] = useState(false);

  const { items, isLoading, isSaving, refetch, create, update, remove } = useEntityCrud<Tenant>({
    api: authApi,
    resource: 'tenants',
    label: 'Tenant',
    statusFilter,
  });

  const [modalItem, setModalItem] = useState<Tenant | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Tenant | null>(null);

  // Clienti dell'anagrafica EDG collegati (ADR058): nome in tabella e, nel
  // form, esclusione di quelli già collegati ad altri tenant
  const { clienteName, settoreOfCliente, seguitoDaOfCliente } = useEdgClienti();
  const takenClienti = useMemo(
    () =>
      new Set(
        items.filter(t => t.clienteUuid && t.id !== modalItem?.id).map(t => t.clienteUuid as string)
      ),
    [items, modalItem]
  );

  const openCreate = () => {
    setModalItem(null);
    setIsModalOpen(true);
  };

  const openEdit = (item: Tenant) => {
    setModalItem(item);
    setIsModalOpen(true);
  };

  const handleSave = async (form: TenantInput) => {
    const ok = modalItem ? await update(modalItem.id, form) : await create(form);
    if (ok) setIsModalOpen(false);
  };

  const cambiaDemo = async () => {
    if (!demoOf) return;
    const diventaDemo = !demoOf.isDemo;
    setDemoInCorso(true);
    try {
      await segnaTenantDemo(demoOf.id, diventaDemo);
      toast?.({ title: diventaDemo ? `"${demoOf.name}" è ora un tenant demo` : `"${demoOf.name}" non è più un tenant demo` });
      setDemoOf(null);
      refetch();
    } catch (err) {
      toast?.danger({ title: 'Segno demo non cambiato', description: err instanceof Error ? err.message : String(err) });
    } finally {
      setDemoInCorso(false);
    }
  };

  const localeLabel = (value: string): string => TENANT_LOCALE_OPTIONS.find(o => o.value === value)?.label ?? value;

  const columns: TableColumn<Tenant>[] = [
    { header: 'Nome', accessor: 'name', sortable: true },
    { header: 'Slug', accessor: 'slug', sortable: true },
    // Settore del cliente collegato (ADR059): sta sull'anagrafica, non sul tenant
    { header: 'Settore', accessor: item => settoreOfCliente(item.clienteUuid) ?? '—' },
    {
      header: 'Cliente',
      accessor: item =>
        item.clienteUuid ? (clienteName(item.clienteUuid) ?? <span className='text-text-secondary'>non in anagrafica</span>) : '—',
    },
    { header: 'Lingua', accessor: item => localeLabel(item.defaultLocale) },
    {
      header: 'Stato',
      accessor: item => <Badge variant={item.isActive ? 'success' : 'default'}>{item.isActive ? 'Attivo' : 'Disattivo'}</Badge>,
    },
    {
      header: 'Tipo',
      accessor: item =>
        item.isSystem ? <Badge variant='info'>Sistema</Badge> : item.isDemo ? <Badge variant='warning'>Demo</Badge> : null,
    },
    // Ultimo uso (fase 2 dei log): accesso, consultazione, modifica o login delle persone del tenant
    ...(canLogs
      ? ([
          {
            header: 'Ultimo uso',
            accessor: item => {
              const u = ultimoUsoDi(item.id);
              return u?.ultimoUso ? (
                <span title={new Date(u.ultimoUso).toLocaleString('it-IT')}>{relativeTime(u.ultimoUso)}</span>
              ) : (
                <span className='text-text-secondary'>mai</span>
              );
            },
          },
        ] as TableColumn<Tenant>[])
      : []),
  ];

  const handleExportPdf = () => {
    exportTableToPdf({
      filename: 'tenant',
      title: 'Tenant',
      columns: [
        { header: 'Nome', accessor: item => item.name },
        { header: 'Slug', accessor: item => item.slug },
        { header: 'Cliente', accessor: item => clienteName(item.clienteUuid) ?? '—' },
        { header: 'Lingua', accessor: item => localeLabel(item.defaultLocale) },
        { header: 'Stato', accessor: item => (item.isActive ? 'Attivo' : 'Disattivo') },
        { header: 'Tipo', accessor: item => (item.isSystem ? 'Sistema' : item.isDemo ? 'Demo' : '—') },
      ],
      data: items,
    });
  };

  return (
    <div className='space-y-6'>
      <PageHeader
        title='Tenant'
        subtitle='Aziende ospitate sulla piattaforma'
        onRefresh={() => {
          refetch();
          void ricaricaUltimoUso();
        }}
        isLoading={isLoading}
      />

      <div className='flex items-end justify-between gap-4'>
        <div className='w-48'>
          <Select
            label='Filtra per stato'
            options={STATUS_FILTER_OPTIONS}
            value={statusFilter}
            onValueChange={v => setStatusFilter(v as StatusFilter)}
          />
        </div>
        <div className='flex gap-3'>
          <ExportPdfAction onClick={handleExportPdf} disabled={items.length === 0} />
          <CreateAction onClick={openCreate} label='Nuovo tenant' />
        </div>
      </div>

      <Table
        data={items}
        columns={columns}
        keyExtractor={item => item.id}
        isLoading={isLoading}
        emptyMessage='Nessun tenant presente'
        striped
        hoverable
        rowActions={{
          enabled: true,
          quickActions: {
            edit: { enabled: true, onEdit: openEdit },
            delete: {
              enabled: isRoot,
              onDelete: item => setToDelete(item),
              canDelete: item => !item.isSystem,
              getItemName: item => item.name,
            },
          },
          actions: item => [
            ...(canManageModules
              ? [{ id: 'modules', label: 'Moduli', icon: <Puzzle className='w-4 h-4' />, onClick: () => setModulesOf(item) }]
              : []),
            ...(canAssist && item.isActive && !item.isSystem
              ? [{ id: 'assistenza', label: 'Accesso assistito', icon: <ExternalLink className='w-4 h-4' />, onClick: () => setAssistOf(item) }]
              : []),
            ...(canLogs
              ? [
                  { id: 'uso', label: 'Uso', icon: <ChartLine className='w-4 h-4' />, onClick: () => setUsoOf(item) },
                  { id: 'attivita', label: 'Attività', icon: <Clock className='w-4 h-4' />, onClick: () => navigate(`${ROUTES.SISTEMA_LOGS}?tenantId=${item.id}`) },
                ]
              : []),
            // Segno demo: solo root, mai il tenant di sistema; si segna solo un tenant attivo
            ...(isRoot && !item.isSystem && (item.isActive || item.isDemo)
              ? [
                  {
                    id: 'demo',
                    label: item.isDemo ? 'Togli il segno demo' : 'Segna come demo',
                    icon: <Presentation className='w-4 h-4' />,
                    onClick: () => setDemoOf(item),
                  },
                ]
              : []),
          ],
        }}
      />

      <TenantModulesModal
        isOpen={!!modulesOf}
        onClose={() => setModulesOf(null)}
        tenant={modulesOf}
        settore={settoreOfCliente(modulesOf?.clienteUuid)}
        seguitoDa={seguitoDaOfCliente(modulesOf?.clienteUuid)}
      />

      <AssistenzaModal tenant={assistOf} onClose={() => setAssistOf(null)} />

      <UsoTenantModal tenant={usoOf} onClose={() => setUsoOf(null)} />

      <TenantFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        isSaving={isSaving}
        item={modalItem}
        takenClienti={takenClienti}
      />

      <ConfirmModal
        isOpen={!!demoOf}
        onClose={() => setDemoOf(null)}
        onConfirm={cambiaDemo}
        isLoading={demoInCorso}
        title={demoOf?.isDemo ? 'Togli il segno demo' : 'Segna come tenant demo'}
        message={
          demoOf?.isDemo
            ? `"${demoOf?.name}" tornerà un tenant normale: i suoi dati restano come sono, ma non si potranno più ricreare come demo.`
            : `"${demoOf?.name}" diventerà un tenant demo: root potrà ricrearne da capo i dati dei moduli per un settore, cancellando quelli che ci sono. Solo per tenant di dimostrazione, mai per un cliente vero.`
        }
        variant={demoOf?.isDemo ? 'default' : 'warning'}
        confirmText={demoOf?.isDemo ? 'Togli il segno' : 'Segna come demo'}
      />

      <ConfirmModal
        isOpen={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await remove(toDelete.id);
          setToDelete(null);
        }}
        title='Elimina tenant'
        message={`Eliminare il tenant "${toDelete?.name}"?`}
        variant='danger'
        confirmText='Elimina'
      />
    </div>
  );
};

export default TenantPage;
