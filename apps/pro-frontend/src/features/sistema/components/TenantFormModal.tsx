// src/features/sistema/components/TenantFormModal.tsx
//
// Creazione e modifica di un tenant. Il campo Cliente (ADR058) collega il
// tenant a un cliente dell'anagrafica EDG: al massimo un tenant per cliente,
// quindi i clienti già collegati ad altri tenant non si propongono. Usato
// anche da Anagrafiche ("Crea tenant"), con i valori iniziali precompilati.
import React, { useEffect, useMemo, useState } from 'react';
import { ConfirmModal, Modal, Button, Input, Select, Switch, Shield, type SelectOption } from '@edg/ui';

import { TENANT_LOCALE_OPTIONS } from '../types';
import type { Tenant, TenantInput } from '../types';
import { useEdgClienti } from '../api/useEdgClienti';
import { leggiLimitiAccount, type LimitiAccount } from '../api/authApi';
import { useConservazioneLog } from '../hooks/useConservazioneLog';

interface TenantFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (form: TenantInput) => Promise<void>;
  isSaving: boolean;
  item: Tenant | null; // null = creazione
  /** Solo in creazione: valori iniziali (es. dal cliente in Anagrafiche) */
  initial?: Partial<TenantInput>;
  /** UUID dei clienti già collegati ad ALTRI tenant: non si ripropongono */
  takenClienti?: ReadonlySet<string>;
}

// Radix Select non ammette un valore vuoto: sentinella per "nessun cliente"
const NO_CLIENTE = '__none__';

const EMPTY_FORM: TenantInput = {
  name: '',
  slug: '',
  clienteUuid: null,
  maxAccounts: null,
  logGiorni: null,
  defaultLocale: 'it',
  isActive: true,
};

/** kebab-case: stessa regola applicata da Joi lato backend (tenantSchemas). */
const SLUG_PATTERN = '^[a-z0-9]+(-[a-z0-9]+)*$';

const TenantFormModal: React.FC<TenantFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  isSaving,
  item,
  initial,
  takenClienti,
}) => {
  const [form, setForm] = useState<TenantInput>(EMPTY_FORM);
  const isSystemTenant = item?.isSystem ?? false;
  const { clienti, isLoading: clientiLoading, settoreOfCliente } = useEdgClienti(isOpen && !isSystemTenant);
  // Il settore sta sul cliente (ADR059): qui si mostra soltanto
  const settore = settoreOfCliente(form.clienteUuid);
  // ADR136: il limite di account del cliente; vuoto = il predefinito del servizio
  const [limiti, setLimiti] = useState<LimitiAccount | null>(null);
  const [maxTesto, setMaxTesto] = useState('');
  useEffect(() => {
    if (isOpen && !isSystemTenant) leggiLimitiAccount().then(setLimiti).catch(() => setLimiti(null));
  }, [isOpen, isSystemTenant]);
  const maxNumero = maxTesto.trim() === '' ? null : Number(maxTesto);
  const erroreMax =
    maxNumero !== null && limiti && (!Number.isInteger(maxNumero) || maxNumero < limiti.minimo || maxNumero > limiti.massimo)
      ? `Intero da ${limiti.minimo} a ${limiti.massimo}, o vuoto`
      : undefined;
  // ADR137: per quanti giorni i log restano nel database; abbassarlo chiede conferma
  const log = useConservazioneLog(isOpen, item?.id ?? null, item?.logGiorni);
  const [confermaLog, setConfermaLog] = useState(false);
  const daSalvare = (): TenantInput => ({ ...form, ...(isSystemTenant ? {} : { maxAccounts: maxNumero }), logGiorni: log.valore });
  const salva = () => (log.daArchiviare > 0 ? setConfermaLog(true) : void onSave(daSalvare()));

  // Clienti proponibili: non collegati ad altri tenant e attivi; quello già
  // scelto resta comunque visibile, anche se nel frattempo disattivato
  const clienteOptions: SelectOption[] = useMemo(
    () => [
      { value: NO_CLIENTE, label: 'Nessun cliente' },
      ...clienti
        .filter(c => c.uuidAnagrafica === form.clienteUuid || (c.isActive && !takenClienti?.has(c.uuidAnagrafica)))
        .map(c => ({
          value: c.uuidAnagrafica,
          label: c.isActive ? c.ragioneSociale : `${c.ragioneSociale} (disattivato)`,
        })),
    ],
    [clienti, form.clienteUuid, takenClienti]
  );

  useEffect(() => {
    if (!isOpen) return;
    setForm(
      item
        ? {
            name: item.name,
            slug: item.slug,
            clienteUuid: item.clienteUuid ?? null,
            maxAccounts: item.maxAccounts ?? null,
            defaultLocale: item.defaultLocale,
            isActive: item.isActive,
          }
        : { ...EMPTY_FORM, ...initial }
    );
    setMaxTesto(item?.maxAccounts != null ? String(item.maxAccounts) : '');
  }, [isOpen, item, initial]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={item ? 'Modifica tenant' : 'Nuovo tenant'}
      size='md'
      footer={
        <div className='flex justify-end gap-3'>
          <Button variant='outline' onClick={onClose} disabled={isSaving}>
            Annulla
          </Button>
          <Button
            variant='primary'
            onClick={salva}
            disabled={!!erroreMax || !!log.errore}
            isLoading={isSaving}
            loadingText='Salvataggio...'
          >
            Salva
          </Button>
        </div>
      }
    >
      <div className='space-y-4'>
        {isSystemTenant && (
          <div className='flex items-center gap-2 rounded-md bg-bg-secondary px-3 py-2 text-sm text-text-secondary'>
            <Shield className='h-4 w-4 shrink-0' />
            <span>
              Tenant di sistema (Express Delivery Group): non può essere eliminato né disattivato. Nome e slug restano
              modificabili.
            </span>
          </div>
        )}

        <Input
          label='Nome'
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          maxLength={128}
          required
        />
        <Input
          label='Slug'
          value={form.slug}
          onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
          pattern={SLUG_PATTERN}
          helperText='Solo lettere minuscole, numeri e trattini (es. mio-tenant)'
          maxLength={64}
          required
        />
        {!isSystemTenant && (
          <Select
            label='Cliente'
            options={clienteOptions}
            value={form.clienteUuid ?? NO_CLIENTE}
            onValueChange={v => setForm(f => ({ ...f, clienteUuid: v === NO_CLIENTE ? null : v }))}
            disabled={clientiLoading}
            helperText={
              form.clienteUuid
                ? `Settore del cliente: ${settore ?? 'non indicato'} (si modifica in Anagrafiche)`
                : "Cliente dell'anagrafica EDG a cui corrisponde il tenant. Facoltativo"
            }
          />
        )}
        {/* lingua, limite di account, conservazione dei log e stato a due a due: meno altezza */}
        <div className='grid items-end gap-4 sm:grid-cols-2'>
          <Select
            label='Lingua di default'
            options={[...TENANT_LOCALE_OPTIONS]}
            value={form.defaultLocale ?? 'it'}
            onValueChange={v => setForm(f => ({ ...f, defaultLocale: v }))}
          />
          {!isSystemTenant && (
            <Input
              label='Account massimi'
              type='number'
              inputMode='numeric'
              min={limiti?.minimo}
              max={limiti?.massimo}
              value={maxTesto}
              onChange={e => setMaxTesto(e.target.value)}
              error={erroreMax}
              helperText={erroreMax ? undefined : limiti ? `Vuoto = ${limiti.accountPerCliente} (predefinito)` : 'Vuoto = il predefinito'}
            />
          )}
          <Input
            label='Log conservati (giorni)'
            type='number'
            inputMode='numeric'
            min={log.limiti?.minimo}
            max={log.limiti?.massimo}
            value={log.testo}
            onChange={e => log.setTesto(e.target.value)}
            error={log.errore}
            helperText={log.aiuto}
          />
          {/* allineato al campo accanto, sopra il suo testo d'aiuto */}
          <div className='pb-6'>
            <Switch
              label='Attivo'
              checked={form.isActive ?? true}
              onCheckedChange={v => setForm(f => ({ ...f, isActive: v }))}
              disabled={isSystemTenant}
            />
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={confermaLog}
        onClose={() => setConfermaLog(false)}
        onConfirm={() => {
          setConfermaLog(false);
          void onSave(daSalvare());
        }}
        title='Conservare i log per meno giorni?'
        message={`Al prossimo giro di archiviazione${log.quando ? ` (${new Date(log.quando).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })})` : ''} circa ${new Intl.NumberFormat('it-IT').format(log.daArchiviare)} eventi di questo tenant passeranno nell'archivio: non si vedranno più in Logs né nelle Attività del cliente, ma restano nei file dell'archivio finché root non li elimina.`}
        confirmText='Salva'
        variant='warning'
      />
    </Modal>
  );
};

export default TenantFormModal;
