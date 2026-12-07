// src/core/guida/hooks/useVociMenuGuida.ts — la voce "Guida" del menu utente, per tutti (ADR135)
import { useMemo } from 'react';
import type { UserMenuItem } from '@edg/auth';
import { BookOpen } from '@edg/ui';

import { GUIDA_PATH } from '../constants';

export function useVociMenuGuida(): UserMenuItem[] {
  return useMemo(() => [{ key: 'guida', label: 'Guida', description: 'Come fare le cose, passo per passo', icon: BookOpen, path: GUIDA_PATH }], []);
}
