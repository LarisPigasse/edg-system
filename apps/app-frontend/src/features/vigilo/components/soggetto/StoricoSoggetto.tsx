// src/features/vigilo/components/soggetto/StoricoSoggetto.tsx
//
// Tutto ciò che è stato registrato sulle scadenze del soggetto, dal più
// recente: quando, quale scadenza, che cosa, con quali dettagli. Sopra,
// Esporta (report, 2026-11-12): tutto lo storico in PDF o CSV. Un clic su una
// riga apre la registrazione con i suoi documenti (ADR130); sul telefono i
// dettagli stanno solo lì, nella tabella restano data, scadenza e che cosa.
import React, { useState } from 'react';
import { Alert, Button, Table } from '@edg/ui';

import { leggiTuttoStorico } from '../../api/soggetti';
import { useEsportazione } from '../../hooks/useEsportazione';
import { useStorico } from '../../hooks/useStorico';
import type { Capacita } from '../../types/io';
import type { RegistrazioneStorico } from '../../types/soggetti';
import { colonneCsvStorico, colonnePdfStorico } from '../../utils/esportaStorico';
import { MenuEsporta } from '../MenuEsporta';
import { PannelloRegistrazione } from '../registrazione/PannelloRegistrazione';
import { giornoBreve } from '../../utils/giorni';
import { dettagliRegistrazione, descrizioneRegistrazione } from '../../utils/registrazioni';
import { nomeFileDi } from '../../utils/testo';

interface Props {
  soggetto: string;
  /** Per il titolo e il nome del file */
  nome: string;
  /** Che cosa può fare chi guarda (vigilo.costi: importi nel CSV; documenti da aggiungere) */
  capacita: Capacita;
}

export const StoricoSoggetto: React.FC<Props> = ({ soggetto, nome, capacita }) => {
  const st = useStorico(soggetto);
  // aperta resta vera solo mentre il pannello è aperto: la riga si tiene per l'animazione di chiusura
  const [scelta, setScelta] = useState<{ r: RegistrazioneStorico | null; aperta: boolean }>({ r: null, aperta: false });
  const esporta = useEsportazione({
    leggi: () => leggiTuttoStorico(soggetto),
    nomeFile: `storico-${nomeFileDi(nome)}`,
    titolo: `Storico · ${nome}`,
    sottotitolo: n => `${n} ${n === 1 ? 'registrazione' : 'registrazioni'}, dalla più recente`,
    colonnePdf: colonnePdfStorico,
    colonneCsv: colonneCsvStorico(capacita.costi),
    vuoto: 'Nessuna registrazione finora.',
  });
  return (
    <div className='space-y-4'>
      <div className='flex justify-end'>
        <MenuEsporta
          size='sm'
          onPdf={() => void esporta.esporta('pdf')}
          onCsv={() => void esporta.esporta('csv')}
          inCorso={esporta.inCorso}
          disabilitato={st.righe.length === 0}
        />
      </div>
      {st.errore && (
        <Alert variant='danger' title='Impossibile leggere lo storico'>
          {st.errore}
        </Alert>
      )}
      <Table
        data={st.righe}
        keyExtractor={r => r.uuid}
        isLoading={st.caricamento && st.righe.length === 0}
        emptyMessage='Nessuna registrazione finora.'
        striped
        hoverable
        onRowClick={r => setScelta({ r, aperta: true })}
        columns={[
          // sul telefono, schede: scadenza in alto, poi che cosa, poi data e dettagli
          { header: 'Data', accessor: r => <span className='whitespace-nowrap'>{giornoBreve(r.eseguitaIl)}</span>, className: 'w-32', scheda: 'riga' },
          { header: 'Scadenza', accessor: r => <span className='font-medium text-text-primary'>{r.scadenza?.titolo ?? '—'}</span>, className: 'min-w-32 whitespace-normal', scheda: 'titolo' },
          {
            header: 'Che cosa',
            className: 'min-w-32 whitespace-normal',
            scheda: 'stato',
            accessor: r => <span className={r.esito === 'negativo' ? 'font-semibold text-orange-700 [.dark_&]:text-orange-400' : undefined}>{descrizioneRegistrazione(r)}</span>,
          },
          {
            header: 'Dettagli',
            accessor: r => <span className='text-text-secondary'>{dettagliRegistrazione(r) || '—'}</span>,
            className: 'hidden min-w-64 whitespace-normal md:table-cell',
            scheda: 'riga',
            inScheda: r => !!dettagliRegistrazione(r),
          },
        ]}
      />
      <PannelloRegistrazione registrazione={scelta.r} aperto={scelta.aperta} onChiudi={() => setScelta(s => ({ ...s, aperta: false }))} capacita={capacita} />
      {st.altre && (
        <div className='flex justify-center'>
          <Button variant='secondary' onClick={() => void st.mostraAltre()} isLoading={st.caricamento} loadingText='Carico…'>
            Mostra altre ({st.totale - st.righe.length})
          </Button>
        </div>
      )}
    </div>
  );
};
