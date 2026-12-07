// src/core/guida/components/GuidaProvider.tsx
//
// Tiene la guida (ADR135): riceve dall'applicazione da dove viene (la
// piattaforma e i moduli che l'utente può aprire), carica i testi alla
// prima richiesta, una volta sola per fonte, e li filtra con i permessi.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@edg/auth';

import { GuidaContext, type ValoreGuida } from '../hooks/useGuida';
import type { CapitoloGuida, FonteGuida, GruppoGuida } from '../types';
import { capitoloVisibile, leggiCapitolo } from '../utils';

// una volta per fonte in tutta la vita della pagina: i testi non cambiano
const giaCaricati = new Map<string, Promise<CapitoloGuida[]>>();
function carica(f: FonteGuida): Promise<CapitoloGuida[]> {
  let p = giaCaricati.get(f.key);
  if (!p) {
    p = f.carica().catch(e => {
      giaCaricati.delete(f.key);
      throw e;
    });
    giaCaricati.set(f.key, p);
  }
  return p;
}

interface Props {
  fonti: FonteGuida[];
  /** Pannello del "?" (lo stato sta fuori perché l'apre l'header) */
  pannelloAperto: boolean;
  onPannello: (aperto: boolean) => void;
  children: React.ReactNode;
}

export const GuidaProvider: React.FC<Props> = ({ fonti, pannelloAperto, onPannello, children }) => {
  const { hasPermission, permissions } = useAuth();
  const [richiesta, setRichiesta] = useState(false);
  const [tentativo, setTentativo] = useState(0);
  const [stato, setStato] = useState<{ gruppi: GruppoGuida[]; caricamento: boolean; errore: string | null }>({
    gruppi: [],
    caricamento: false,
    errore: null,
  });
  const giro = useRef(0);

  useEffect(() => {
    if (!richiesta) return;
    const mio = ++giro.current;
    setStato(s => ({ ...s, caricamento: true, errore: null }));
    Promise.all(fonti.map(carica))
      .then(liste => {
        if (mio !== giro.current) return;
        const gruppi = fonti
          .map((f, i) => ({
            key: f.key,
            nome: f.nome,
            basePath: f.basePath,
            capitoli: liste[i].filter(c => capitoloVisibile(c, hasPermission, permissions)).map(leggiCapitolo),
          }))
          .filter(g => g.capitoli.length > 0);
        setStato({ gruppi, caricamento: false, errore: null });
      })
      .catch(() => {
        if (mio === giro.current) setStato(s => ({ ...s, caricamento: false, errore: 'La guida non si è caricata: riprova tra poco.' }));
      });
  }, [richiesta, tentativo, fonti, hasPermission, permissions]);

  const richiedi = useCallback(() => setRichiesta(true), []);
  const riprova = useCallback(() => setTentativo(t => t + 1), []);
  const apriPannello = useCallback(() => onPannello(true), [onPannello]);
  const chiudiPannello = useCallback(() => onPannello(false), [onPannello]);

  const valore = useMemo<ValoreGuida>(
    () => ({ ...stato, richiedi, riprova, pannelloAperto, apriPannello, chiudiPannello }),
    [stato, richiedi, riprova, pannelloAperto, apriPannello, chiudiPannello]
  );
  return <GuidaContext.Provider value={valore}>{children}</GuidaContext.Provider>;
};
