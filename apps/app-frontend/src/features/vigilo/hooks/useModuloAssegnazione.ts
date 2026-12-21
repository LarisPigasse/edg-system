// src/features/vigilo/hooks/useModuloAssegnazione.ts
//
// Salvare un'assegnazione (2026-12-21): nuova, con il cambio di conducente se
// scelto; modificata o terminata; eliminata (solo per gli errori). L'errore
// del servizio va nel toast e il pannello resta aperto (es. "Mario Rossi ha
// già Furgone 01 dal 3 mar"). Ogni funzione dice se è andata.
import { useState } from 'react';
import { useToast } from '@edg/ui';

import { creaAssegnazione, eliminaAssegnazione, modificaAssegnazione } from '../api/soggetti';
import type { Assegnazione, DatiAssegnazione } from '../types/soggetti';
import { elencoNomi } from '../utils/assegnazioni';
import { giornoBreve, giornoCon } from '../utils/giorni';

/** "Furgone 01 a Mario Rossi" */
const chiACosa = (a: Pick<Assegnazione, 'soggetto' | 'persona'>) => `${a.soggetto?.nome ?? 'Il mezzo'} a ${a.persona?.nome ?? 'la persona'}`;

export function useModuloAssegnazione() {
  const toast = useToast();
  const [inCorso, setInCorso] = useState(false);

  const prova = async (fn: () => Promise<void>, fallito: string): Promise<boolean> => {
    setInCorso(true);
    try {
      await fn();
      return true;
    } catch (e) {
      toast?.danger({ title: fallito, description: (e as Error).message });
      return false;
    } finally {
      setInCorso(false);
    }
  };

  const crea = (dati: DatiAssegnazione) =>
    prova(async () => {
      const a = await creaAssegnazione(dati);
      toast?.({
        title: 'Assegnazione salvata',
        description: `${chiACosa(a)} ${giornoCon('da', a.dal)}.${a.terminate.length ? ` Terminata quella di ${elencoNomi(a.terminate)}.` : ''}`,
      });
    }, 'Assegnazione non salvata');

  const modifica = (a: Assegnazione, dati: Partial<Pick<Assegnazione, 'dal' | 'al' | 'note'>>) =>
    prova(async () => {
      const nuova = await modificaAssegnazione(a.uuid, dati);
      const terminata = !a.al && !!nuova.al;
      toast?.({
        title: terminata ? 'Assegnazione terminata' : 'Assegnazione modificata',
        description: terminata ? `${chiACosa(nuova)}: ultimo giorno il ${giornoBreve(nuova.al!)}.` : chiACosa(nuova),
      });
    }, 'Assegnazione non salvata');

  const elimina = (a: Assegnazione) =>
    prova(async () => {
      await eliminaAssegnazione(a.uuid);
      toast?.({ title: 'Assegnazione eliminata', description: chiACosa(a) });
    }, 'Assegnazione non eliminata');

  return { inCorso, crea, modifica, elimina };
}
