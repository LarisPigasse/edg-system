// src/features/vigilo/components/assegnazioni/TerminaAssegnazione.tsx
//
// Termina un'assegnazione (2026-12-21): si chiede solo l'ultimo giorno d'uso,
// proposto oggi (o il giorno di inizio, se comincia più avanti). Fino a quel
// giorno compreso la persona riceve gli avvisi del mezzo e lo vede fra i suoi.
import React, { useEffect, useState } from 'react';
import { Button, DatePicker, Modal } from '@edg/ui';

import type { useModuloAssegnazione } from '../../hooks/useModuloAssegnazione';
import type { Assegnazione } from '../../types/soggetti';
import { aGiorno, daGiorno, oggiLocale } from '../../utils/giorni';

interface Props {
  assegnazione: Assegnazione | null;
  onChiudi: () => void;
  onSalvato: () => void;
  m: ReturnType<typeof useModuloAssegnazione>;
}

export const TerminaAssegnazione: React.FC<Props> = ({ assegnazione: a, onChiudi, onSalvato, m }) => {
  const [al, setAl] = useState('');

  useEffect(() => {
    if (!a) return;
    const oggi = oggiLocale();
    setAl(a.dal > oggi ? a.dal : a.al && a.al < oggi ? a.al : oggi);
  }, [a]);

  const conferma = async () => {
    if (!a || !al) return;
    if (await m.modifica(a, { al })) {
      onChiudi();
      onSalvato();
    }
  };

  return (
    <Modal
      isOpen={!!a}
      onClose={() => !m.inCorso && onChiudi()}
      title='Termina l’assegnazione'
      description={a ? `${a.soggetto?.nome ?? ''} a ${a.persona?.nome ?? ''}` : undefined}
      size='sm'
      footer={
        <div className='flex justify-end gap-3'>
          <Button variant='secondary' onClick={onChiudi} disabled={m.inCorso}>
            Annulla
          </Button>
          <Button onClick={() => void conferma()} disabled={!al} isLoading={m.inCorso} loadingText='Salvo…'>
            Termina
          </Button>
        </div>
      }
    >
      <div className='space-y-3'>
        <DatePicker
          label='Ultimo giorno d’uso'
          value={al ? daGiorno(al) : undefined}
          onChange={d => setAl(d ? aGiorno(d) : '')}
          minDate={a ? daGiorno(a.dal) : undefined}
          required
        />
        <p className='text-sm text-text-secondary'>
          Fino a quel giorno compreso {a?.persona?.nome ?? 'la persona'} riceve gli avvisi del mezzo. La riga resta nella storia delle assegnazioni.
        </p>
      </div>
    </Modal>
  );
};
