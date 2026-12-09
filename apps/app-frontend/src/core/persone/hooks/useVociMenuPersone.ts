// src/core/persone/hooks/useVociMenuPersone.ts
//
// La voce "Persone e accessi" del menu utente, solo per chi ha il permesso
// account.persone (l'amministratore del cliente, ADR136).
import { useMemo } from 'react';
import { useAuth, type UserMenuItem } from '@edg/auth';
import { Users } from '@edg/ui';

import { PERMESSO_PERSONE, PERSONE_PATH } from '../constants';

export function useVociMenuPersone(): UserMenuItem[] {
  const { hasPermission } = useAuth();
  const puo = hasPermission(PERMESSO_PERSONE);
  return useMemo(
    () => (puo ? [{ key: 'persone', label: 'Persone e accessi', description: 'Gli account della tua azienda', icon: Users, path: PERSONE_PATH }] : []),
    [puo]
  );
}
