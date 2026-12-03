// src/core/attivita/hooks/useVociMenuAttivita.ts
//
// La voce "Attività" del menu utente, solo per chi ha il permesso
// account.attivita (l'amministratore del cliente, ADR133).
import { useMemo } from 'react';
import { useAuth, type UserMenuItem } from '@edg/auth';
import { History } from '@edg/ui';

import { ATTIVITA_PATH, PERMESSO_ATTIVITA } from '../constants';

export function useVociMenuAttivita(): UserMenuItem[] {
  const { hasPermission } = useAuth();
  const puo = hasPermission(PERMESSO_ATTIVITA);
  return useMemo(
    () =>
      puo
        ? [
            {
              key: 'attivita',
              label: 'Attività',
              description: 'Modifiche, accessi e assistenza nel tuo spazio',
              icon: History,
              path: ATTIVITA_PATH,
            },
          ]
        : [],
    [puo]
  );
}
