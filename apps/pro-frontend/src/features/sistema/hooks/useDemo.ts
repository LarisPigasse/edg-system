// src/features/sistema/hooks/useDemo.ts — lo stato della demo di un tenant demo (ADR117 fase 4)
//
// Lo stato è condiviso per modulo e tenant: chi lo rilegge lo passa a tutti
// quelli che lo stanno guardando (il riquadro della demo e la riga delle
// impostazioni), così dopo una ricreazione si aggiornano insieme.
// - useDemo: legge e, mentre la demo si prepara, rilegge ogni DEMO_RILETTURA_MS;
//   alla fine chiama `onFatta` (es. per rileggere il riepilogo dei dati).
// - useDemoCreata: solo la demo creata, senza riletture (legge una volta se manca).
import { useCallback, useEffect, useRef, useState } from 'react';

import { leggiDemo } from '../api/demoApi';
import { DEMO_RILETTURA_MS, demoInCorso } from '../constants/demo';
import type { CreazioneDemo, StatoDemo } from '../types/demo';

interface Condiviso {
  stato: StatoDemo | null;
  inVolo: Promise<StatoDemo> | null;
  ascolta: Set<(s: StatoDemo) => void>;
}
const condivisi = new Map<string, Condiviso>();

function condiviso(modulo: string, idTenant: number): Condiviso {
  const k = `${modulo}:${idTenant}`;
  let c = condivisi.get(k);
  if (!c) {
    c = { stato: null, inVolo: null, ascolta: new Set() };
    condivisi.set(k, c);
  }
  return c;
}

/** Una lettura per volta: chi chiede mentre è in volo aspetta la stessa */
async function leggiCondiviso(modulo: string, idTenant: number): Promise<StatoDemo> {
  const c = condiviso(modulo, idTenant);
  if (!c.inVolo) {
    c.inVolo = leggiDemo(modulo, idTenant).finally(() => {
      c.inVolo = null;
    });
    const s = await c.inVolo;
    c.stato = s;
    c.ascolta.forEach(f => f(s));
    return s;
  }
  return c.inVolo;
}

/** Riceve lo stato quando qualcun altro lo rilegge */
function useAscolta(modulo: string, idTenant: number | null, set: (s: StatoDemo) => void) {
  useEffect(() => {
    if (idTenant == null) return;
    const c = condiviso(modulo, idTenant);
    c.ascolta.add(set);
    return () => {
      c.ascolta.delete(set);
    };
  }, [modulo, idTenant, set]);
}

export function useDemo(modulo: string, idTenant: number | null, onFatta?: () => void) {
  const [stato, setStato] = useState<StatoDemo | null>(() => (idTenant == null ? null : condiviso(modulo, idTenant).stato));
  const [errore, setErrore] = useState<string | null>(null);
  const turno = useRef(0);
  const eraInCorso = useRef(false);
  const fatta = useRef(onFatta);
  fatta.current = onFatta;

  const ricevi = useCallback((s: StatoDemo) => {
    setStato(s);
    setErrore(null);
    const inCorso = demoInCorso(s.lavoro?.fase);
    if (eraInCorso.current && !inCorso) fatta.current?.();
    eraInCorso.current = inCorso;
  }, []);
  useAscolta(modulo, idTenant, ricevi);

  const ricarica = useCallback(async () => {
    if (idTenant == null) return;
    const mio = ++turno.current;
    try {
      const s = await leggiCondiviso(modulo, idTenant);
      if (mio === turno.current) ricevi(s);
    } catch (e) {
      if (mio === turno.current) setErrore((e as Error).message);
    }
  }, [modulo, idTenant, ricevi]);

  useEffect(() => {
    void ricarica();
  }, [ricarica]);

  const inCorso = demoInCorso(stato?.lavoro?.fase);
  useEffect(() => {
    if (!inCorso) return;
    const t = setInterval(() => void ricarica(), DEMO_RILETTURA_MS);
    return () => clearInterval(t);
  }, [inCorso, ricarica]);

  return { stato, errore, ricarica, inCorso };
}

/** La demo creata sul tenant (null se non c'è o se `attivo` è false) */
export function useDemoCreata(modulo: string, idTenant: number | null, attivo: boolean): CreazioneDemo | null {
  const id = attivo ? idTenant : null;
  const [stato, setStato] = useState<StatoDemo | null>(() => (id == null ? null : condiviso(modulo, id).stato));
  useAscolta(modulo, id, setStato);
  useEffect(() => {
    if (id == null || condiviso(modulo, id).stato) return;
    leggiCondiviso(modulo, id).catch(() => undefined);
  }, [modulo, id]);
  return stato?.creata ?? null;
}
