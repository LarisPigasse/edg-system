// src/core/guida/hooks/useGuida.ts
//
// La guida per chi la sta leggendo (ADR135): i gruppi (piattaforma e moduli
// che l'utente può aprire) con i capitoli che i suoi permessi gli fanno
// vedere, e il pannello del "?" aperto o chiuso. I testi si caricano solo la
// prima volta che servono (pagina della guida o pannello).
import { createContext, useContext, useEffect } from 'react';

import type { GruppoGuida } from '../types';

export interface ValoreGuida {
  gruppi: GruppoGuida[];
  caricamento: boolean;
  errore: string | null;
  /** Chiede i testi (la prima volta li carica) */
  richiedi: () => void;
  /** Dopo un errore: carica di nuovo */
  riprova: () => void;
  /** Il pannello del "?" */
  pannelloAperto: boolean;
  apriPannello: () => void;
  chiudiPannello: () => void;
}

export const GuidaContext = createContext<ValoreGuida | null>(null);

/** La guida, con i testi caricati */
export function useGuida(): ValoreGuida {
  const v = useContext(GuidaContext);
  if (!v) throw new Error('useGuida va usato dentro GuidaProvider');
  const { richiedi } = v;
  useEffect(() => richiedi(), [richiedi]);
  return v;
}

/** La guida così com'è, senza chiedere i testi (es. per aprire o chiudere il pannello) */
export function usePannelloGuida(): ValoreGuida {
  const v = useContext(GuidaContext);
  if (!v) throw new Error('usePannelloGuida va usato dentro GuidaProvider');
  return v;
}
