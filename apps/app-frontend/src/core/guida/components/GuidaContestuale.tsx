// src/core/guida/components/GuidaContestuale.tsx
//
// Il pannello del "?" dell'header (ADR135): mostra il capitolo della pagina
// in cui si è; se la pagina non ne ha uno, l'indice per sceglierlo. I
// collegamenti della guida restano nel pannello; quelli alle pagine
// dell'applicazione lo chiudono. "Apri nella guida" porta alla pagina.
import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Sheet, Skeleton } from '@edg/ui';

import { PREFISSO_PANNELLO } from '../constants';
import { useGuida, usePannelloGuida } from '../hooks/useGuida';
import { capitoloDellaPagina, leggiLinkGuida, percorsoCapitolo, trovaCapitolo } from '../utils';
import { IndiceGuida } from './IndiceGuida';
import { TestoCapitolo } from './TestoCapitolo';

type Vista = { gruppo: string; capitolo: string; sezione?: string } | { indice: true };

const scorriA = (id: string) => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'smooth' });

/** Il contenuto: si monta solo a pannello aperto, così i testi si caricano solo quando servono */
const Contenuto: React.FC<{ vista: Vista | null; setVista: (v: Vista) => void }> = ({ vista, setVista }) => {
  const { gruppi, caricamento, errore, riprova, chiudiPannello } = useGuida();
  const { pathname } = useLocation();

  // alla prima apertura: il capitolo di questa pagina, altrimenti l'indice
  useEffect(() => {
    if (vista || !gruppi.length) return;
    const { gruppo, capitolo } = capitoloDellaPagina(gruppi, pathname);
    setVista(gruppo && capitolo ? { gruppo: gruppo.key, capitolo: capitolo.id } : { indice: true });
  }, [vista, gruppi, pathname, setVista]);

  // in cima a ogni capitolo, o alla sezione chiesta
  const sezione = vista && 'capitolo' in vista ? vista.sezione : undefined;
  const chiave = vista && 'capitolo' in vista ? `${vista.gruppo}/${vista.capitolo}` : 'indice';
  useEffect(() => {
    const t = window.setTimeout(() => scorriA(sezione ? `${PREFISSO_PANNELLO}${sezione}` : `${PREFISSO_PANNELLO}inizio`), 64);
    return () => window.clearTimeout(t);
  }, [chiave, sezione]);

  if (errore)
    return (
      <Alert variant='danger' title='Guida non disponibile'>
        {errore}{' '}
        <button type='button' className='underline' onClick={riprova}>
          Riprova
        </button>
      </Alert>
    );
  if (caricamento || !vista)
    return (
      <div className='space-y-3'>
        <Skeleton className='h-5 w-2/3' />
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-5/6' />
      </div>
    );

  const trovato = 'capitolo' in vista ? trovaCapitolo(gruppi, vista.gruppo, vista.capitolo) : null;
  if (!trovato)
    return (
      <div className='space-y-4'>
        <span id={`${PREFISSO_PANNELLO}inizio`} />
        <p className='text-sm text-text-secondary'>
          {'indice' in vista ? 'Questa pagina non ha un capitolo suo: scegli quello che ti serve.' : 'Questo capitolo non c’è: scegline un altro.'}
        </p>
        <IndiceGuida gruppi={gruppi} onScegli={(g, c) => setVista({ gruppo: g.key, capitolo: c.id })} />
      </div>
    );

  return (
    <div>
      <span id={`${PREFISSO_PANNELLO}inizio`} />
      <TestoCapitolo
        capitolo={trovato.capitolo}
        prefissoId={PREFISSO_PANNELLO}
        onSezione={id => scorriA(`${PREFISSO_PANNELLO}${id}`)}
        onLink={(href, e) => {
          const g = leggiLinkGuida(href);
          if (g) {
            e.preventDefault();
            setVista(g);
          } else chiudiPannello();
        }}
      />
    </div>
  );
};

export const GuidaContestuale: React.FC = () => {
  const { gruppi, pannelloAperto, chiudiPannello } = usePannelloGuida();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [vista, setVista] = useState<Vista | null>(null);

  // chiuso: la prossima volta si riparte dalla pagina in cui si sarà
  useEffect(() => {
    if (!pannelloAperto) setVista(null);
  }, [pannelloAperto]);

  // si cambia pagina (es. un collegamento del testo): il pannello si chiude
  const pagina = useRef(pathname);
  useEffect(() => {
    if (pagina.current !== pathname && pannelloAperto) chiudiPannello();
    pagina.current = pathname;
  }, [pathname, pannelloAperto, chiudiPannello]);

  const trovato = vista && 'capitolo' in vista ? trovaCapitolo(gruppi, vista.gruppo, vista.capitolo) : null;

  return (
    <Sheet
      isOpen={pannelloAperto}
      onOpenChange={aperto => !aperto && chiudiPannello()}
      size='lg'
      title={trovato?.capitolo.titolo ?? 'Guida'}
      description={trovato ? `${trovato.gruppo.nome}${trovato.capitolo.descrizione ? ` · ${trovato.capitolo.descrizione}` : ''}` : 'Come fare le cose, passo per passo'}
      footer={
        <>
          {trovato && (
            <Button variant='outline' onClick={() => setVista({ indice: true })}>
              Tutti i capitoli
            </Button>
          )}
          <Button
            variant='primary'
            onClick={() => {
              chiudiPannello();
              navigate(trovato ? percorsoCapitolo(trovato.gruppo.key, trovato.capitolo.id) : percorsoCapitolo(''));
            }}
          >
            {trovato ? 'Apri nella guida' : 'Vai alla guida'}
          </Button>
        </>
      }
    >
      {pannelloAperto && <Contenuto vista={vista} setVista={setVista} />}
    </Sheet>
  );
};
