// src/features/sistema/components/module-data/DemoModulo.tsx
//
// La demo di un tenant demo nel riquadro del modulo (ADR117 fase 4): com'è
// stata creata, la fase se si sta preparando, dove vanno le email degli
// avvisi. Root la crea o ricrea e riaccende le email; l'admin EDG legge.
// Con `azioniIn` i pulsanti vanno nella barra delle azioni del riquadro
// (finestra Moduli: tutte le azioni del modulo in basso, allineate).
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Button, Spinner } from '@edg/ui';
import { useAuth } from '@edg/auth';

import { FASI_DEMO } from '../../constants/demo';
import { useDemo } from '../../hooks/useDemo';
import CreaDemoModal from './CreaDemoModal';
import EmailDemoModal from './EmailDemoModal';

interface DemoModuloProps {
  modulo: string;
  nomeModulo: string;
  tenant: { id: number; name: string };
  /** Quando la demo è pronta (es. rileggere il riepilogo dei dati) */
  onFatta: () => void;
  /** Dove mettere i pulsanti: assente = qui sotto; null = barra non ancora pronta */
  azioniIn?: HTMLElement | null;
}

const quando = (iso: string) => new Date(iso).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const DemoModulo: React.FC<DemoModuloProps> = ({ modulo, nomeModulo, tenant, onFatta, azioniIn }) => {
  const { isRoot } = useAuth();
  const { stato, errore, ricarica, inCorso } = useDemo(modulo, tenant.id, onFatta);
  const [crea, setCrea] = useState(false);
  const [email, setEmail] = useState(false);

  if (errore) return <p className='text-xs text-text-warning'>Demo non disponibile: {errore}</p>;
  if (!stato) return null;
  const { creata, lavoro, emailFino } = stato;
  const fase = inCorso && lavoro ? (FASI_DEMO.find(f => f.fase === lavoro.fase)?.etichetta ?? lavoro.fase) : null;

  const pulsanti = isRoot && (
    <>
      <Button size='sm' variant='outline' onClick={() => setCrea(true)}>
        {inCorso ? 'Segui la demo…' : creata ? 'Ricrea demo…' : 'Crea demo…'}
      </Button>
      <Button size='sm' variant='outline' onClick={() => setEmail(true)} disabled={inCorso}>
        {emailFino ? 'Email…' : 'Riaccendi le email…'}
      </Button>
    </>
  );

  return (
    <div className='space-y-1 text-xs'>
      <p className='text-text-primary'>
        <span className='text-text-secondary'>Demo: </span>
        {creata ? (
          <>
            {creata.nome}, creata il {quando(creata.creataIl)} ({creata.mesi} mesi di storia)
          </>
        ) : (
          'nessuna demo creata qui'
        )}
        <span className='text-text-secondary'> · Email: </span>
        {emailFino ? <span className='text-text-warning'>riaccese fino al {quando(emailFino)}</span> : 'solo nell’app'}
      </p>
      {fase && (
        <p className='flex items-center gap-2 text-text-primary'>
          <Spinner size='xs' />
          <span>
            {lavoro!.nome} in preparazione: {fase.toLowerCase()}…
          </span>
        </p>
      )}
      {lavoro?.fase === 'errore' && <p className='text-text-warning'>Ultima demo non riuscita: {lavoro.errore}</p>}
      {pulsanti &&
        (azioniIn === undefined ? <div className='flex flex-wrap gap-2 pt-1'>{pulsanti}</div> : azioniIn && createPortal(pulsanti, azioniIn))}
      <CreaDemoModal isOpen={crea} onClose={() => setCrea(false)} modulo={modulo} nomeModulo={nomeModulo} tenant={tenant} stato={stato} ricarica={ricarica} />
      <EmailDemoModal
        isOpen={email}
        onClose={() => setEmail(false)}
        modulo={modulo}
        tenant={tenant}
        emailFino={emailFino}
        oreMassime={stato.emailOreMassime}
        onCambiate={() => void ricarica()}
      />
    </div>
  );
};

export default DemoModulo;
