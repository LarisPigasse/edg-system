// src/core/persone/hooks/usePersone.ts
//
// Le persone del cliente (ADR136): l'elenco con attivi e limite, i ruoli e le
// azioni, ognuna con il suo messaggio. Dopo ogni azione si rilegge l'elenco
// (i numeri del limite li tiene auth-service). Solo l'ultima lettura conta.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '@edg/ui';

import * as api from '../api';
import type { DatiPersona, ElencoPersone, Persona, RuoloPersona } from '../types';
import { corpoPersona, nomePersona } from '../utils';

export function usePersone() {
  const toast = useToast();
  const [elenco, setElenco] = useState<ElencoPersone | null>(null);
  const [ruoli, setRuoli] = useState<RuoloPersona[]>([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [inCorso, setInCorso] = useState(false);
  const turno = useRef(0);

  const carica = useCallback(async () => {
    const mio = ++turno.current;
    setCaricamento(true);
    try {
      const [e, r] = await Promise.all([api.leggiPersone(), api.leggiRuoli()]);
      if (mio !== turno.current) return;
      setElenco(e);
      setRuoli(r);
      setErrore(null);
    } catch (err) {
      if (mio === turno.current) setErrore((err as Error).message);
    } finally {
      if (mio === turno.current) setCaricamento(false);
    }
  }, []);

  useEffect(() => {
    void carica();
  }, [carica]);

  /** Esegue un'azione: messaggio di riuscita o d'errore, poi rilegge; true se è andata */
  const esegui = useCallback(
    async (azione: () => Promise<unknown>, riuscita: { title: string; description?: string }): Promise<boolean> => {
      setInCorso(true);
      try {
        await azione();
        toast?.(riuscita);
        await carica();
        return true;
      } catch (err) {
        toast?.danger({ title: 'Operazione non riuscita', description: (err as Error).message });
        return false;
      } finally {
        setInCorso(false);
      }
    },
    [carica, toast]
  );

  const crea = (d: DatiPersona) =>
    esegui(() => api.creaPersona({ ...corpoPersona(d), password: d.password ?? '' }), {
      title: 'Account creato',
      description: `${nomePersona({ nome: d.nome, cognome: d.cognome, email: d.email })} può entrare con l'email e la password che hai scelto.`,
    });

  const modifica = (p: Persona, d: DatiPersona) => {
    const corpo = corpoPersona({ ...d, password: '' });
    // il proprio ruolo non si cambia: non si manda
    return esegui(() => api.modificaPersona(p.uuid, p.tu ? { nome: corpo.nome, cognome: corpo.cognome, email: corpo.email } : corpo), {
      title: 'Account aggiornato',
      description: nomePersona(p),
    });
  };

  const password = (p: Persona, nuova: string) =>
    esegui(() => api.nuovaPassword(p.uuid, nuova), {
      title: 'Password cambiata',
      description: `${nomePersona(p)} entrerà con la nuova password: le sue sessioni aperte sono state chiuse.`,
    });

  const attivo = (p: Persona, si: boolean) =>
    esegui(() => api.impostaAttivo(p.uuid, si), {
      title: si ? 'Account riattivato' : 'Account disattivato',
      description: si ? `${nomePersona(p)} può entrare di nuovo.` : `${nomePersona(p)} non può più entrare: i suoi dati restano.`,
    });

  const chiudiSessioni = (p: Persona) =>
    esegui(() => api.chiudiSessioni(p.uuid), { title: 'Sessioni chiuse', description: `${nomePersona(p)} deve entrare di nuovo su ogni dispositivo.` });

  const elimina = (p: Persona) => esegui(() => api.eliminaPersona(p.uuid), { title: 'Account eliminato', description: nomePersona(p) });

  const pieno = !!elenco && elenco.attivi >= elenco.limite;

  return { elenco, ruoli, caricamento, errore, inCorso, pieno, ricarica: carica, crea, modifica, password, attivo, chiudiSessioni, elimina };
}

export type StatoPersone = ReturnType<typeof usePersone>;
