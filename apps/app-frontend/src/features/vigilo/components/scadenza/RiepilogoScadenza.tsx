// src/features/vigilo/components/scadenza/RiepilogoScadenza.tsx
//
// In testa al pannello: lo stato e i dati che servono per decidere. Per un
// guasto (B10a): da riparare entro, la descrizione e se blocca l'uso. Per
// un guasto o un promemoria anche chi l'ha segnalato (aggiunto) e quando;
// per una scadenza chiusa quando, perché e da chi. Una chiusa non ha più uno
// stato da seguire: in testa "Chiusa" e il motivo, in grigio, al posto dello
// stato di quando era aperta.
import React from 'react';

import { MOTIVI_CHIUSURA } from '../../constants/elencoScadenze';
import { StatoScadenza } from '../StatoScadenza';
import type { DettaglioScadenza } from '../../types/scadenze';
import { chiusuraDi } from '../../utils/descrizioneScadenza';
import { aGiorno, giornoBreve, giornoEsteso } from '../../utils/giorni';
import { misura, nomeContatore } from '../../utils/misure';

export const RiepilogoScadenza: React.FC<{ s: DettaglioScadenza }> = ({ s }) => {
  const c = s.contatore;
  const guasto = s.natura === 'riparazione';
  const righe: [string, React.ReactNode][] = [
    [guasto ? 'Da riparare entro' : 'Scadenza', s.scadeIl ? giornoEsteso(s.scadeIl) : 'da inserire'],
    ...(guasto && s.bloccaUso ? [['Blocca l’uso', 'il mezzo è sospeso finché non è riparato'] as [string, string]] : []),
    ...(s.sogliaUso !== null && c ? [['Soglia', misura(s.sogliaUso, c.unita)] as [string, string]] : []),
    ...(c?.valore != null
      ? [[nomeContatore(c), `${misura(c.valore, c.unita)}${c.lettoIl ? ` · letto il ${giornoBreve(c.lettoIl)}` : ''}`] as [string, string]]
      : []),
    ...(s.stimataIl && c ? [['Soglia stimata', giornoEsteso(s.stimataIl)] as [string, string]] : []),
    ...(s.limiteIl && s.limiteIl !== s.scadeIl ? [['Ultimo giorno utile', giornoEsteso(s.limiteIl)] as [string, string]] : []),
    ...(guasto ? [] : [['Cadenza', s.impostazioni.frasi.cadenza] as [string, string]]),
    ...(s.note ? [[guasto ? 'Descrizione' : 'Note', s.note] as [string, string]] : []),
    ...(s.aggiunta?.da
      ? [[guasto ? 'Segnalato da' : 'Aggiunto da', `${s.aggiunta.da} · ${giornoBreve(aGiorno(new Date(s.aggiunta.il)))}`] as [string, string]]
      : []),
    ...(s.chiusa ? [['Chiusa', chiusuraDi(s)] as [string, string]] : []),
  ];
  return (
    <div className='rounded-lg border border-border-default bg-bg-primary px-4 py-3'>
      {s.chiusa ? (
        <p className='text-lg font-bold text-text-secondary'>Chiusa · {MOTIVI_CHIUSURA[s.chiusa.motivo] ?? s.chiusa.motivo}</p>
      ) : (
        <StatoScadenza stato={s.stato} testo={s.testo} className='whitespace-normal text-lg' />
      )}
      <dl className='mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm'>
        {righe.map(([etichetta, valore]) => (
          <React.Fragment key={etichetta}>
            <dt className='text-text-secondary'>{etichetta}</dt>
            <dd className='text-text-primary first-letter:uppercase'>{valore}</dd>
          </React.Fragment>
        ))}
      </dl>
    </div>
  );
};
