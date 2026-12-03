// src/core/attivita/hooks/useAttivita.ts — l'elenco delle attività con i filtri (ADR133)
//
// Prima pagina a ogni cambio di filtro (la ricerca dopo una breve attesa),
// "Mostra altre" aggiunge la pagina dopo; una risposta arrivata dopo un
// cambio di filtro si scarta. leggiTutte serve alle esportazioni: legge a
// pagine piene fino al massimo deciso da log-service.
import { useCallback, useEffect, useRef, useState } from 'react';

import { leggiAttivita, leggiPersone } from '../api';
import { ATTESA_RICERCA_MS, FILTRI_INIZIALI, RIGHE_ATTIVITA, RIGHE_ESPORTAZIONE } from '../constants';
import type { FiltriAttivita, VoceAttivita } from '../types';

export function useAttivita() {
  const [filtri, setFiltri] = useState<FiltriAttivita>(FILTRI_INIZIALI);
  // la ricerca vale dopo l'attesa: il campo si aggiorna subito, la lettura dopo
  const [cerca, setCerca] = useState('');
  const [voci, setVoci] = useState<VoceAttivita[]>([]);
  const [totale, setTotale] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [persone, setPersone] = useState<string[]>([]);
  const turno = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => setFiltri(f => (f.cerca === cerca ? f : { ...f, cerca })), ATTESA_RICERCA_MS);
    return () => clearTimeout(t);
  }, [cerca]);

  const carica = useCallback(async (f: FiltriAttivita, p: number) => {
    const mio = ++turno.current;
    setCaricamento(true);
    try {
      const r = await leggiAttivita(f, p, RIGHE_ATTIVITA);
      if (mio !== turno.current) return;
      setVoci(v => (p === 1 ? r.voci : [...v, ...r.voci]));
      setTotale(r.totale);
      setPagina(p);
      setErrore(null);
    } catch (e) {
      if (mio === turno.current) setErrore((e as Error).message);
    } finally {
      if (mio === turno.current) setCaricamento(false);
    }
  }, []);

  useEffect(() => {
    void carica(filtri, 1);
  }, [filtri, carica]);

  useEffect(() => {
    leggiPersone()
      .then(setPersone)
      .catch(() => setPersone([]));
  }, []);

  /** Tutte le voci dei filtri attuali, fino al massimo; troncate = ce n'erano di più */
  const leggiTutte = useCallback(async (): Promise<{ righe: VoceAttivita[]; troncate: boolean }> => {
    const righe: VoceAttivita[] = [];
    let massimo = Infinity;
    let tot = 0;
    for (let p = 1; ; p++) {
      const r = await leggiAttivita(filtri, p, RIGHE_ESPORTAZIONE);
      massimo = r.esportaMassimo;
      tot = r.totale;
      righe.push(...r.voci);
      if (!r.voci.length || righe.length >= Math.min(tot, massimo)) break;
    }
    return { righe: righe.slice(0, massimo), troncate: tot > massimo };
  }, [filtri]);

  const imposta = (cambio: Partial<FiltriAttivita>) => setFiltri(f => ({ ...f, ...cambio }));
  const filtriAttivi = filtri.tipo !== 'tutte' || filtri.periodo !== 'tutto' || !!filtri.persona || !!filtri.modulo || !!cerca.trim();
  const azzera = () => {
    setCerca('');
    setFiltri(FILTRI_INIZIALI);
  };

  return {
    filtri,
    imposta,
    cerca,
    setCerca,
    azzera,
    filtriAttivi,
    voci,
    totale,
    caricamento,
    errore,
    persone,
    altre: voci.length < totale,
    mostraAltre: () => carica(filtri, pagina + 1),
    ricarica: () => carica(filtri, 1),
    leggiTutte,
  };
}

export type StatoAttivita = ReturnType<typeof useAttivita>;
