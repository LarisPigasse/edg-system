// src/features/sistema/components/module-data/CreaDemoModal.tsx
//
// Crea o ricrea la demo di un tenant demo (ADR117 fase 4, solo root): scelta
// del settore (quelli senza demo "in arrivo"), che cosa succede, conferma con
// il nome del tenant. Poi la stessa finestra segue il lavoro fase per fase;
// si può chiudere: il lavoro continua e la riga Demo ne mostra la fase.
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Check, Input, Modal, RadioGroup, Spinner, useToast } from '@edg/ui';

import { creaDemo } from '../../api/demoApi';
import { FASI_DEMO, demoInCorso } from '../../constants/demo';
import type { StatoDemo } from '../../types/demo';

interface CreaDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  modulo: string;
  nomeModulo: string;
  tenant: { id: number; name: string };
  stato: StatoDemo | null;
  /** Rilegge lo stato (avvia la rilettura periodica) */
  ricarica: () => Promise<void>;
}

/** "22 soggetti, 151 registrazioni…" dai conteggi della demo */
function sintesi(c: Record<string, number>): string {
  const voci: [string, string, string][] = [
    ['soggetti', 'soggetto', 'soggetti'],
    ['registrazioni', 'registrazione', 'registrazioni'],
    ['rifornimenti', 'rifornimento', 'rifornimenti'],
    ['documenti', 'documento', 'documenti'],
  ];
  return voci
    .filter(([k]) => c[k])
    .map(([k, uno, molti]) => `${c[k].toLocaleString('it-IT')} ${c[k] === 1 ? uno : molti}`)
    .join(', ');
}

const CreaDemoModal: React.FC<CreaDemoModalProps> = ({ isOpen, onClose, modulo, nomeModulo, tenant, stato, ricarica }) => {
  const toast = useToast();
  const disponibili = useMemo(() => stato?.settori.filter(s => s.disponibile) ?? [], [stato]);
  const [settore, setSettore] = useState('');
  const [nome, setNome] = useState('');
  const [invio, setInvio] = useState(false);
  /** Dopo "Crea": la finestra mostra l'avanzamento */
  const [seguo, setSeguo] = useState(false);
  /** Ricrea o crea, deciso all'apertura (durante il lavoro la demo di prima sparisce) */
  const [ricrea, setRicrea] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setNome('');
    setSettore(stato?.creata?.settore ?? disponibili[0]?.chiave ?? '');
    setSeguo(demoInCorso(stato?.lavoro?.fase));
    setRicrea(!!stato?.creata || demoInCorso(stato?.lavoro?.fase));
    // solo all'apertura
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const lavoro = stato?.lavoro ?? null;
  const confermato = nome.trim() === tenant.name.trim() && !!settore;
  const opzioni = (stato?.settori ?? []).map(s => ({
    value: s.chiave,
    label: s.nome,
    description: s.disponibile ? (stato?.creata?.settore === s.chiave ? 'La demo di adesso' : undefined) : 'In arrivo',
    disabled: !s.disponibile,
  }));

  const avvia = async () => {
    setInvio(true);
    try {
      await creaDemo(modulo, tenant.id, settore);
      setSeguo(true);
      await ricarica();
    } catch (err) {
      toast?.danger({ title: 'La demo non è partita', description: err instanceof Error ? err.message : String(err) });
    } finally {
      setInvio(false);
    }
  };

  const indice = lavoro ? FASI_DEMO.findIndex(f => f.fase === lavoro.fase) : -1;
  const finita = lavoro?.fase === 'fatta';

  const avanzamento = lavoro && (
    <div className='space-y-3'>
      <p className='text-sm text-text-secondary'>
        Demo {lavoro.nome} — {demoInCorso(lavoro.fase) ? 'in preparazione: dura circa un minuto, puoi chiudere la finestra.' : finita ? 'pronta.' : 'non riuscita.'}
      </p>
      <ol className='space-y-2'>
        {FASI_DEMO.map((f, i) => {
          const fatta = finita || (indice >= 0 && i < indice);
          const ora = !finita && i === indice;
          return (
            <li key={f.fase} className='flex items-center gap-2 text-sm'>
              <span className='flex h-4 w-4 items-center justify-center'>
                {fatta ? <Check className='h-4 w-4 text-text-success' /> : ora ? <Spinner size='xs' /> : <span className='h-1.5 w-1.5 rounded-full bg-border-default' />}
              </span>
              <span className={fatta || ora ? 'text-text-primary' : 'text-text-secondary'}>{f.etichetta}</span>
            </li>
          );
        })}
      </ol>
      {finita && lavoro.esito && (
        <Alert variant='success' title={`Fatta in ${Math.round(lavoro.esito.durataMs / 1000)} secondi`}>
          {sintesi(lavoro.esito.conteggi)}. Storia dal {new Date(lavoro.esito.inizio).toLocaleDateString('it-IT')} a oggi.
        </Alert>
      )}
      {finita && !!lavoro.esito?.problemi.length && (
        <Alert variant='warning' title={`${lavoro.esito.problemi.length} voci non riuscite`}>
          {lavoro.esito.problemi.slice(0, 4).join(' · ')}
        </Alert>
      )}
      {lavoro.fase === 'errore' && (
        <Alert variant='danger' title='La demo non è riuscita'>
          {lavoro.errore ?? 'Errore sconosciuto'}. I dettagli sono nei log.
        </Alert>
      )}
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={invio ? () => undefined : onClose}
      title={`${ricrea ? 'Ricrea' : 'Crea'} la demo di ${nomeModulo}`}
      description={tenant.name}
      size='md'
      footer={
        seguo ? (
          <div className='flex justify-end'>
            <Button variant='outline' onClick={onClose}>
              Chiudi
            </Button>
          </div>
        ) : (
          <div className='flex justify-end gap-3'>
            <Button variant='outline' onClick={onClose} disabled={invio}>
              Annulla
            </Button>
            <Button variant='danger' onClick={avvia} disabled={!confermato || invio || !disponibili.length} isLoading={invio}>
              {ricrea ? 'Ricrea la demo' : 'Crea la demo'}
            </Button>
          </div>
        )
      }
    >
      {seguo && lavoro ? (
        avanzamento
      ) : (
        <div className='space-y-4'>
          {/* Due colonne allineate: i settori non vanno a capo in ordine sparso */}
          <RadioGroup
            label='Settore'
            orientation='horizontal'
            className='grid grid-cols-2'
            options={opzioni}
            value={settore}
            onValueChange={setSettore}
          />
          <Alert variant='warning' title={ricrea ? 'La demo di adesso sparisce' : 'Quello che c’è sparisce'}>
            Tutto quello che c&apos;è in {nomeModulo} per questo tenant sparisce, configurazione compresa (restano gli account e i log). Poi{' '}
            {nomeModulo} viene avviato con il settore scelto e riempito con una storia di prova che arriva a oggi. Dura circa un minuto: intanto
            chi è collegato vede dati a metà. Le email degli avvisi restano nell&apos;app.
          </Alert>
          <Input
            label={`Per confermare scrivi il nome del tenant: ${tenant.name}`}
            value={nome}
            onChange={e => setNome(e.target.value)}
            autoComplete='off'
          />
        </div>
      )}
    </Modal>
  );
};

export default CreaDemoModal;
