// src/features/sistema/components/tenant/scheda/RiquadroAccount.tsx
//
// Scheda del tenant (ADR117 fase 6) › Account: quanti sono (attivi e no), per
// ruolo, chi amministra e l'ultimo accesso. "Vedi tutti" apre la pagina Account
// già filtrata sul tenant (?tenantId=). Si leggono fino a LIMITE_ACCOUNT
// account: oltre, il totale resta giusto (dalla paginazione) e il resto è
// calcolato sui primi. Per un cliente, accanto agli attivi il suo limite (ADR136):
// quello del tenant o il predefinito; in arancio se gli attivi lo superano
// (account creati da EDG, o limite abbassato dopo).
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Badge, Button, Riquadro, Skeleton, relativeTime } from '@edg/ui';

import { ROUTES } from '../../../../../config';
import { authApi, leggiLimitiAccount } from '../../../api/authApi';
import type { Account, Tenant } from '../../../types';

/** Account letti per il riepilogo (massimo del backend: 100) */
const LIMITE_ACCOUNT = 64;

interface Props {
  tenant: Tenant;
}

const nome = (a: Account) => [a.firstName, a.lastName].filter(Boolean).join(' ') || a.email;
const dataOra = (iso: string) => new Date(iso).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });

const RiquadroAccount: React.FC<Props> = ({ tenant }) => {
  const navigate = useNavigate();
  const [account, setAccount] = useState<Account[] | null>(null);
  const [totale, setTotale] = useState(0);
  const [errore, setErrore] = useState<string | null>(null);
  const [predefinito, setPredefinito] = useState<number | null>(null);

  useEffect(() => {
    if (tenant.isSystem) return;
    leggiLimitiAccount()
      .then(l => setPredefinito(l.accountPerCliente))
      .catch(() => setPredefinito(null));
  }, [tenant.isSystem]);
  const limite = tenant.isSystem ? null : (tenant.maxAccounts ?? predefinito);

  useEffect(() => {
    let vivo = true;
    authApi
      .listResource<Account>('accounts', { active: 'all', limit: LIMITE_ACCOUNT, extra: { tenantId: tenant.id } })
      .then(res => {
        if (!vivo) return;
        setAccount(res.data ?? []);
        setTotale(res.meta?.total ?? res.data?.length ?? 0);
      })
      .catch(err => vivo && setErrore((err as Error).message));
    return () => {
      vivo = false;
    };
  }, [tenant.id]);

  const attivi = (account ?? []).filter(a => a.isActive);
  const perRuolo = attivi.reduce<Record<string, number>>((acc, a) => {
    const r = a.role?.name ?? '—';
    acc[r] = (acc[r] ?? 0) + 1;
    return acc;
  }, {});
  const amministratori = attivi.filter(a => a.role?.name === 'admin');
  const ultimo = attivi.reduce<string | null>((u, a) => (a.lastLogin && (!u || a.lastLogin > u) ? a.lastLogin : u), null);

  return (
    <Riquadro
      titolo='Account'
      conteggio={account ? totale : undefined}
      accanto={account ? (limite !== null ? `${attivi.length} di ${limite} attivi` : `${attivi.length} attivi`) : undefined}
      azioni={
        <Button size='sm' variant='outline' onClick={() => navigate(`${ROUTES.SISTEMA_ACCOUNT}?tenantId=${tenant.id}`)}>
          Vedi tutti
        </Button>
      }
    >
      {errore ? (
        <Alert variant='warning'>Account non disponibili: {errore}</Alert>
      ) : !account ? (
        <Skeleton className='h-16 w-full' />
      ) : account.length === 0 ? (
        <p className='text-sm text-text-secondary'>Nessun account in questo tenant.</p>
      ) : (
        <div className='space-y-3 text-sm'>
          {limite !== null && (
            <p className={attivi.length > limite ? 'text-text-warning' : 'text-xs text-text-secondary'}>
              {attivi.length > limite
                ? `Oltre il limite del cliente (${limite}): non può aggiungere account finché gli attivi non scendono sotto il limite.`
                : `Il cliente può avere al massimo ${limite} account attivi${tenant.maxAccounts == null ? ' (predefinito)' : ''}: si cambia con Modifica.`}
            </p>
          )}
          <div className='flex flex-wrap items-center gap-2'>
            {Object.entries(perRuolo)
              .sort((a, b) => b[1] - a[1])
              .map(([ruolo, n]) => (
                <Badge key={ruolo} variant='default'>
                  {ruolo} <span className='ml-1 font-semibold tabular-nums'>{n}</span>
                </Badge>
              ))}
            <span className='text-xs text-text-secondary'>
              ultimo accesso {ultimo ? <span title={dataOra(ultimo)}>{relativeTime(ultimo)}</span> : 'mai'}
            </span>
          </div>
          <div>
            <p className='mb-1 text-xs text-text-secondary'>Amministratori</p>
            {amministratori.length === 0 ? (
              <p className='text-text-warning'>Nessun amministratore attivo</p>
            ) : (
              <ul className='space-y-1'>
                {amministratori.map(a => (
                  <li key={a.id} className='flex flex-wrap items-baseline justify-between gap-x-3'>
                    <span className='min-w-0 truncate' title={a.email}>
                      {nome(a)}
                      {nome(a) !== a.email && <span className='ml-2 text-xs text-text-secondary'>{a.email}</span>}
                    </span>
                    <span className='text-xs text-text-secondary'>
                      {a.lastLogin ? <span title={dataOra(a.lastLogin)}>{relativeTime(a.lastLogin)}</span> : 'mai entrato'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Riquadro>
  );
};

export default RiquadroAccount;
