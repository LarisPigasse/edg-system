// src/features/sistema/components/situazione/PromemoriaModal.tsx
//
// I promemoria di scadenza mandati per un'attivazione: quando, per quale
// evento e soglia, a chi (cliente o EDG) e com'è andata, dal più recente.
import React from 'react';
import { Badge, Modal } from '@edg/ui';

import { EVENTI_PROMEMORIA } from '../../constants/situazioneModulo';
import type { PromemoriaInviato, RigaSituazione } from '../../types/situazioneModulo';
import { descriviPromemoria } from '../../utils/situazioneModulo';

const DATA_ORA = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const ESITI: Record<PromemoriaInviato['esito'], { label: string; variant: 'success' | 'warning' | 'danger' | 'default' }> = {
  inviato: { label: 'Inviato', variant: 'success' },
  parziale: { label: 'In parte', variant: 'warning' },
  fallito: { label: 'Non riuscito', variant: 'danger' },
  nessuno: { label: 'Nessun destinatario', variant: 'default' },
};

interface Props {
  riga: RigaSituazione | null;
  nomeModulo: string;
  onClose: () => void;
}

const PromemoriaModal: React.FC<Props> = ({ riga, nomeModulo, onClose }) => (
  <Modal isOpen={!!riga} onClose={onClose} title={riga ? `Promemoria · ${riga.tenant.name} · ${nomeModulo}` : ''} size='md'>
    {riga && riga.promemoria.length === 0 ? (
      <p className='text-sm text-text-secondary'>Nessun promemoria mandato per questa attivazione.</p>
    ) : (
      <ul className='divide-y divide-border-thin text-sm'>
        {riga?.promemoria.map(p => (
          <li key={`${p.evento}-${p.soglia}-${p.riferimento}`} className='space-y-1 py-3 first:pt-0 last:pb-0'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <span className='font-medium text-text-primary'>{EVENTI_PROMEMORIA[p.evento]}</span>
              <Badge variant={ESITI[p.esito].variant}>{ESITI[p.esito].label}</Badge>
            </div>
            <p className='text-text-secondary'>
              {descriviPromemoria(p)} · {DATA_ORA.format(new Date(p.quando))}
              {p.tentativi > 1 && ` · ${p.tentativi} tentativi`}
            </p>
            {p.destinatari.length > 0 && (
              <ul className='space-y-0.5 text-xs'>
                {p.destinatari.map(d => (
                  <li key={`${d.chi}-${d.email}`} className={d.esito === 'fallito' ? 'text-text-danger' : 'text-text-secondary'}>
                    {d.chi === 'edg' ? 'EDG' : 'Cliente'}: {d.email}
                    {d.esito === 'fallito' && ` — non riuscito${d.errore ? ` (${d.errore})` : ''}`}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    )}
  </Modal>
);

export default PromemoriaModal;
