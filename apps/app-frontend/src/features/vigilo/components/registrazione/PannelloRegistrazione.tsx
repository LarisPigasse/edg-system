// src/features/vigilo/components/registrazione/PannelloRegistrazione.tsx
//
// Il dettaglio di una registrazione (dallo storico del soggetto, ADR130):
// che cosa è stato fatto e da chi, i dati su due colonne per non allungare
// il pannello, i costi solo a chi li vede, e in fondo i suoi documenti (foto,
// fatture, verbali). Si possono aggiungere documenti anche dopo, per esempio
// la fattura che arriva più tardi: chi può modificare, o l'addetto sulle sue
// registrazioni; mai in assistenza in sola lettura, mai su una respinta.
import React from 'react';
import { useSolaLettura } from '@edg/auth';
import { Button, Sheet, cn } from '@edg/ui';

import type { Capacita } from '../../types/io';
import type { Registrazione } from '../../types/scadenze';
import { eAddetto } from '../../utils/capacita';
import { giornoBreve, giornoEsteso } from '../../utils/giorni';
import { euro, testoEsecuzione, testoOre } from '../../utils/manodopera';
import { testoNumero } from '../../utils/numeri';
import { autoreRegistrazione, descrizioneRegistrazione } from '../../utils/registrazioni';
import { Documenti } from '../documenti/Documenti';

const QUANDO = new Intl.DateTimeFormat('it-IT', { dateStyle: 'medium', timeStyle: 'short' });
const quando = (iso: string | null): string | null => (iso ? QUANDO.format(new Date(iso)) : null);
const maiuscola = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

const STATO: Record<Registrazione['stato'], string> = {
  confermata: 'Confermata',
  'da-confermare': 'Segnalata, da confermare',
  respinta: 'Respinta',
};

/** Un dato: etichetta sopra, valore sotto; `largo` occupa le due colonne */
const Dato: React.FC<{ etichetta: string; largo?: boolean; children: React.ReactNode }> = ({ etichetta, largo, children }) => (
  <div className={cn('min-w-0', largo && 'sm:col-span-2')}>
    <dt className='text-xs text-text-secondary'>{etichetta}</dt>
    <dd className='break-words text-sm text-text-primary'>{children}</dd>
  </div>
);

interface Props {
  /** La registrazione con la sua scadenza; null = chiuso */
  registrazione: (Registrazione & { scadenza?: { uuid: string; titolo: string } | null }) | null;
  aperto: boolean;
  onChiudi: () => void;
  capacita: Capacita;
}

export const PannelloRegistrazione: React.FC<Props> = ({ registrazione: r, aperto, onChiudi, capacita }) => {
  const solaLettura = useSolaLettura();
  const addetto = eAddetto(capacita);
  const puoAggiungere = !!r && !solaLettura && r.stato !== 'respinta' && (capacita.write || (capacita.own && r.tua));
  const autore = r ? autoreRegistrazione(r) : null;

  return (
    <Sheet
      isOpen={aperto}
      onOpenChange={o => !o && onChiudi()}
      size='md'
      title={r?.scadenza?.titolo ?? 'Registrazione'}
      description={r ? `${maiuscola(giornoEsteso(r.eseguitaIl))} · ${descrizioneRegistrazione(r)}` : undefined}
      footer={
        <Button variant='secondary' onClick={onChiudi}>
          Chiudi
        </Button>
      }
    >
      {r && (
        <div className='space-y-6'>
          <dl className='grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2'>
            <Dato etichetta='Stato'>
              {STATO[r.stato]}
              {r.stato === 'respinta' && r.motivoRifiuto ? `: ${r.motivoRifiuto}` : ''}
            </Dato>
            <Dato etichetta='Eseguita il'>{giornoBreve(r.eseguitaIl)}</Dato>
            <Dato etichetta={r.automatica ? 'Registrazione' : 'Registrata'}>
              {r.automatica ? 'Automatica (rinnovo tacito)' : [autore && maiuscola(autore), quando(r.registrataIl)].filter(Boolean).join(' · ')}
            </Dato>
            {r.confermataIl && <Dato etichetta='Confermata'>{[r.confermataDa, quando(r.confermataIl)].filter(Boolean).join(' · ')}</Dato>}
            {r.esecuzione && <Dato etichetta='Lavoro'>{maiuscola(testoEsecuzione(r.esecuzione))}</Dato>}
            {r.fornitore && <Dato etichetta='Fornitore'>{r.fornitore.nome}</Dato>}
            {r.riferimento && <Dato etichetta='Riferimento'>{r.riferimento}</Dato>}
            {r.lettura != null && <Dato etichetta='Lettura del contatore'>{testoNumero(r.lettura, 0)}</Dato>}
            {r.dataNuova && (
              <Dato etichetta='Scadenza'>
                {r.dataPrecedente ? `dal ${giornoBreve(r.dataPrecedente)} al ${giornoBreve(r.dataNuova)}` : `nuova data ${giornoBreve(r.dataNuova)}`}
              </Dato>
            )}
            {r.motivo && <Dato etichetta='Motivo'>{r.motivo}</Dato>}
            {r.manodopera.length > 0 && (
              <Dato etichetta={`Manodopera interna · ${testoOre(r.oreManodopera)}`} largo>
                <ul>
                  {r.manodopera.map((m, i) => (
                    <li key={i} className='flex justify-between gap-4'>
                      <span>{m.nome ?? 'Dipendente'}</span>
                      <span className='tabular-nums text-text-secondary'>
                        {testoOre(m.ore)}
                        {m.costo != null && ` · ${euro(m.costo)}`}
                      </span>
                    </li>
                  ))}
                </ul>
              </Dato>
            )}
            {r.importo != null && <Dato etichetta={r.manodopera.length ? 'Importo del fornitore' : 'Importo'}>{euro(r.importo)}</Dato>}
            {r.manodopera.length > 0 && r.costoManodopera != null && <Dato etichetta='Costo della manodopera'>{euro(r.costoManodopera)}</Dato>}
            {r.manodopera.length > 0 && r.costoTotale != null && (
              <Dato etichetta='Costo totale'>
                <span className='font-semibold'>{euro(r.costoTotale)}</span>
              </Dato>
            )}
            {r.note && (
              <Dato etichetta='Note' largo>
                <span className='whitespace-pre-line'>{r.note}</span>
              </Dato>
            )}
          </dl>

          <Documenti
            entita='registrazione'
            id={r.uuid}
            attivo={aperto}
            puoModificare={puoAggiungere}
            soloTuoi={addetto}
            titolo='Documenti della registrazione'
            descrizione='Foto, fatture, verbali'
            etichettaCarica='Aggiungi'
          />
        </div>
      )}
    </Sheet>
  );
};
