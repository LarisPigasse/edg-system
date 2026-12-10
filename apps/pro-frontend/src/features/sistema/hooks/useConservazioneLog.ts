// src/features/sistema/hooks/useConservazioneLog.ts
//
// Il campo "Log conservati (giorni)" del modulo del tenant (ADR137): testo,
// validazione dentro i limiti di log-service, testo d'aiuto e, quando il
// valore si abbassa su un tenant che esiste, l'anteprima di quanti eventi
// archivierà il prossimo giro (letta dopo una breve pausa di battitura).
import { useEffect, useState } from 'react';

import { anteprimaArchivio, leggiLimitiConservazione } from '../api/archivioLogApi';
import type { AnteprimaArchivio, LimitiConservazione } from '../types/archivioLog';

/** Attesa dopo l'ultimo tasto prima di chiedere l'anteprima */
const PAUSA_MS = 512;

const DATA = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
const numero = new Intl.NumberFormat('it-IT');

export function useConservazioneLog(isOpen: boolean, idTenant: number | null, salvato: number | null | undefined) {
  const [limiti, setLimiti] = useState<LimitiConservazione | null>(null);
  const [testo, setTesto] = useState('');
  const [anteprima, setAnteprima] = useState<AnteprimaArchivio | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTesto(salvato != null ? String(salvato) : '');
    setAnteprima(null);
    leggiLimitiConservazione()
      .then(setLimiti)
      .catch(() => setLimiti(null));
  }, [isOpen, salvato]);

  const valore = testo.trim() === '' ? null : Number(testo);
  const errore =
    valore !== null && limiti && (!Number.isInteger(valore) || valore < limiti.minimo || valore > limiti.massimo)
      ? `Intero da ${limiti.minimo} a ${limiti.massimo}, o vuoto`
      : undefined;
  const prima = limiti ? (salvato ?? limiti.predefinito) : null;
  const dopo = limiti ? (valore ?? limiti.predefinito) : null;
  const abbassato = !errore && idTenant != null && prima != null && dopo != null && dopo < prima;

  useEffect(() => {
    if (!abbassato || idTenant == null || dopo == null) {
      setAnteprima(null);
      return;
    }
    const t = setTimeout(() => {
      anteprimaArchivio(idTenant, dopo)
        .then(setAnteprima)
        .catch(() => setAnteprima(null));
    }, PAUSA_MS);
    return () => clearTimeout(t);
  }, [abbassato, idTenant, dopo]);

  const predefinito = limiti ? `Vuoto = ${limiti.predefinito} (predefinito)` : 'Vuoto = il predefinito';
  const aiuto = errore
    ? undefined
    : anteprima && anteprima.eventi > 0
      ? `Il ${DATA.format(new Date(anteprima.quando))} si archivieranno circa ${numero.format(anteprima.eventi)} eventi`
      : predefinito;

  return {
    testo,
    setTesto,
    /** Da mandare al servizio: null = predefinito */
    valore,
    errore,
    aiuto,
    limiti,
    /** Eventi che il prossimo giro archivierà per l'abbassamento (0 = nessuno, nessuna conferma) */
    daArchiviare: abbassato ? (anteprima?.eventi ?? 0) : 0,
    quando: anteprima?.quando ?? null,
  };
}
