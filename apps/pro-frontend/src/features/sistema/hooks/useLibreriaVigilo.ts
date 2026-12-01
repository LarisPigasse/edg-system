// src/features/sistema/hooks/useLibreriaVigilo.ts — la libreria di Vigilo in sola lettura (ADR117 fase 7)
//
// Una lettura all'apertura della pagina e a ogni "Aggiorna"; solo l'ultima
// lettura conta. Mentre si rilegge resta la libreria di prima (niente salti).
import { useCallback, useEffect, useRef, useState } from 'react';

import { vigiloApi } from '../api/vigiloApi';
import type { LibreriaVigilo } from '../types/vigilo';

export function useLibreriaVigilo() {
  const [libreria, setLibreria] = useState<LibreriaVigilo | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [caricamento, setCaricamento] = useState(false);
  const turno = useRef(0);

  const leggi = useCallback(async () => {
    const mio = ++turno.current;
    setCaricamento(true);
    try {
      const res = await vigiloApi.libreria();
      if (mio !== turno.current) return;
      setLibreria(res.data ?? null);
      setErrore(res.data ? null : 'Risposta vuota dal servizio');
    } catch (e) {
      if (mio === turno.current) setErrore((e as Error).message);
    } finally {
      if (mio === turno.current) setCaricamento(false);
    }
  }, []);

  useEffect(() => {
    void leggi();
  }, [leggi]);

  return { libreria, errore, caricamento, ricarica: leggi };
}
