// src/core/attivita/pages/AttivitaPage.tsx
//
// "Attività" (ADR133): l'amministratore del cliente vede le modifiche ai dati,
// gli accessi dei suoi utenti e gli ingressi dell'assistenza EDG nel suo
// spazio, dalla più recente, con i filtri e l'esportazione in PDF o CSV.
// Non ci sono le consultazioni né gli indirizzi IP (scelta dell'utente).
// Nel menu utente, solo con il permesso account.attivita; senza, la pagina
// lo dice e non legge nulla.
import React, { useState } from 'react';
import { useAuth } from '@edg/auth';
import { Alert, Button, MenuEsporta, PageHeader, exportTableToCsv, exportTableToPdf, useToast } from '@edg/ui';

import { useMyModules } from '../../modules';
import { FiltriAttivita } from '../components/FiltriAttivita';
import { TabellaAttivita } from '../components/TabellaAttivita';
import { PERMESSO_ATTIVITA } from '../constants';
import { useAttivita } from '../hooks/useAttivita';
import { colonneCsv, colonnePdf, filtriInParole, oggi } from '../utils';

/** Sempre con il punto delle migliaia: l'italiano di Intl non raggruppa sotto le 10.000 */
const numero = (n: number) => n.toLocaleString('it-IT', { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions);

const Contenuto: React.FC = () => {
  const a = useAttivita();
  const toast = useToast();
  const { modules } = useMyModules();
  const [esporto, setEsporto] = useState(false);

  const esporta = async (formato: 'pdf' | 'csv') => {
    setEsporto(true);
    try {
      const { righe, troncate } = await a.leggiTutte();
      if (!righe.length) {
        toast?.({ title: 'Niente da esportare', description: 'Nessuna attività con questi filtri.' });
        return;
      }
      const nomi = new Map(modules.map(m => [m.key, m.name]));
      const filename = `attivita-${oggi()}`;
      if (formato === 'pdf')
        exportTableToPdf({ filename, title: 'Attività del tuo spazio', subtitle: `${numero(righe.length)} attività, dalla più recente · ${filtriInParole(a.filtri, nomi)}`, columns: colonnePdf(nomi), data: righe });
      else exportTableToCsv({ filename, columns: colonneCsv(nomi), data: righe });
      if (troncate) toast?.({ title: 'Esportazione parziale', description: `Sono entrate le prime ${numero(righe.length)} attività: restringi il periodo o i filtri.` });
    } catch (e) {
      toast?.danger({ title: 'Esportazione non riuscita', description: (e as Error).message });
    } finally {
      setEsporto(false);
    }
  };

  return (
    <div className='space-y-6'>
      <PageHeader
        title='Attività'
        subtitle="Le modifiche ai dati, gli accessi delle persone e gli ingressi dell'assistenza EDG nel tuo spazio."
        onRefresh={() => void a.ricarica()}
        isLoading={a.caricamento}
        actions={<MenuEsporta onPdf={() => void esporta('pdf')} onCsv={() => void esporta('csv')} inCorso={esporto} disabilitato={a.totale === 0} />}
      />

      <FiltriAttivita a={a} />

      {a.errore ? (
        <Alert variant='danger' title='Attività non disponibili'>
          {a.errore}
        </Alert>
      ) : (
        <div className='space-y-3'>
          {!a.caricamento && a.totale > 0 && (
            <p className='text-sm text-text-secondary'>
              {numero(a.totale)} attività
              {a.filtriAttivi ? ' con questi filtri' : ''}, dalla più recente
            </p>
          )}
          <TabellaAttivita voci={a.voci} caricamento={a.caricamento} vuoto={a.filtriAttivi ? 'Nessuna attività con questi filtri.' : 'Nessuna attività finora.'} />
          {a.altre && (
            <div className='flex justify-center'>
              <Button variant='secondary' onClick={() => void a.mostraAltre()} isLoading={a.caricamento} loadingText='Carico…'>
                Mostra altre ({numero(a.totale - a.voci.length)})
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const AttivitaPage: React.FC = () => {
  const { hasPermission } = useAuth();
  if (!hasPermission(PERMESSO_ATTIVITA)) {
    return (
      <Alert variant='warning' title='Attività'>
        Questa pagina è per l'amministratore del tuo spazio.
      </Alert>
    );
  }
  return <Contenuto />;
};

export default AttivitaPage;
