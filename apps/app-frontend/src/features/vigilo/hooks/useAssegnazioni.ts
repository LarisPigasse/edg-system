// src/features/vigilo/hooks/useAssegnazioni.ts
//
// Chi usa un mezzo, o quali mezzi usa una persona: in corso, future e
// passate. `versione` cambia dopo un salvataggio fatto fuori (pannello della
// pagina): si rilegge.
import { useCallback, useEffect, useState } from 'react';

import { leggiAssegnazioni } from '../api/soggetti';
import type { Assegnazione } from '../types/soggetti';

export function useAssegnazioni(uuid: string, comePersona: boolean, versione = 0) {
  const [righe, setRighe] = useState<Assegnazione[]>([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [giro, setGiro] = useState(0);

  useEffect(() => {
    let valido = true;
    setCaricamento(true);
    leggiAssegnazioni(comePersona ? { persona: uuid } : { soggetto: uuid })
      .then(r => valido && (setRighe(r), setErrore(null)))
      .catch((e: Error) => valido && setErrore(e.message))
      .finally(() => valido && setCaricamento(false));
    return () => {
      valido = false;
    };
  }, [uuid, comePersona, versione, giro]);

  const ricarica = useCallback(() => setGiro(g => g + 1), []);

  return { righe, caricamento, errore, ricarica };
}
