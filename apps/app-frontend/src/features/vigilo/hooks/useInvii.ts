// src/features/vigilo/hooks/useInvii.ts
//
// Email automatiche sospese (2026-12-10): lettura e, per chi ha vigilo.config,
// sospensione e ripresa della parte dell'amministratore, con il toast.
// `sfondo`: la lettura per l'avviso in un'altra pagina non è una consultazione.
import { useCallback, useEffect, useState } from 'react';
import { useToast } from '@edg/ui';

import { INTESTAZIONE_SFONDO } from '../../../core/notifications/constants';
import { cambiaInvii, leggiInvii } from '../api/impostazioni';
import type { StatoInvii } from '../types/invii';

export function useInvii({ sfondo = false }: { sfondo?: boolean } = {}) {
  const toast = useToast();
  const [stato, setStato] = useState<StatoInvii | null>(null);
  const [inCorso, setInCorso] = useState(false);

  const ricarica = useCallback(async () => {
    try {
      setStato(await leggiInvii(sfondo ? INTESTAZIONE_SFONDO : undefined));
    } catch {
      setStato(null); // l'avviso semplicemente non compare
    }
  }, [sfondo]);

  useEffect(() => {
    void ricarica();
  }, [ricarica]);

  /** true se è andata: la conferma si chiude solo allora */
  const cambia = async (sospese: boolean): Promise<boolean> => {
    setInCorso(true);
    try {
      setStato((await cambiaInvii(sospese)).data);
      toast?.(
        sospese
          ? { title: 'Email sospese', description: 'Gli avvisi restano nell’app; le email non partono finché non le riprendi.' }
          : { title: 'Email riprese', description: 'Gli avvisi nuovi tornano a partire anche per email.' }
      );
      return true;
    } catch (e) {
      toast?.danger({ title: sospese ? 'Email non sospese' : 'Email non riprese', description: (e as Error).message });
      return false;
    } finally {
      setInCorso(false);
    }
  };

  return { stato, inCorso, ricarica, cambia };
}

export type StatoUseInvii = ReturnType<typeof useInvii>;
