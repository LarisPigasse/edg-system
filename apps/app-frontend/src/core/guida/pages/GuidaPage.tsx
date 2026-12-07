// src/core/guida/pages/GuidaPage.tsx
//
// La guida (ADR135): /guida è l'ingresso (ricerca e capitoli per gruppo),
// /guida/<gruppo>/<capitolo> un capitolo, con l'indice a sinistra dai
// 1024 px e nel pannello "Indice" sotto. La ricerca sta in cima a tutte e
// due: con una domanda, al posto del contenuto ci sono i risultati.
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Alert, BookOpen, Button, PageHeader, Sheet, Skeleton } from '@edg/ui';

import { CampoRicercaGuida, RisultatiGuida } from '../components/RicercaGuida';
import { IndiceGuida } from '../components/IndiceGuida';
import { TestoCapitolo } from '../components/TestoCapitolo';
import { useGuida } from '../hooks/useGuida';
import type { GruppoGuida } from '../types';
import { cercaNellaGuida, percorsoCapitolo, trovaCapitolo, viciniDi } from '../utils';

const scorriA = (id: string) => document.getElementById(id)?.scrollIntoView({ block: 'start' });

const Attesa: React.FC = () => (
  <div className='space-y-3'>
    <Skeleton className='h-6 w-1/3' />
    <Skeleton className='h-4 w-full' />
    <Skeleton className='h-4 w-5/6' />
    <Skeleton className='h-4 w-2/3' />
  </div>
);

/** L'ingresso: i capitoli di ogni gruppo, a schede */
const Ingresso: React.FC<{ gruppi: GruppoGuida[] }> = ({ gruppi }) => (
  <div className='space-y-8'>
    {gruppi.map(g => (
      <section key={g.key} aria-labelledby={`gruppo-${g.key}`}>
        <h2 id={`gruppo-${g.key}`} className='mb-3 text-xs font-semibold uppercase tracking-wide text-text-secondary'>
          {g.nome}
        </h2>
        <ul className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
          {g.capitoli.map(c => (
            <li key={c.id}>
              <Link
                to={percorsoCapitolo(g.key, c.id)}
                className='flex h-full flex-col rounded-lg border border-border-thin bg-bg-primary px-4 py-3 transition-colors hover:border-border-default hover:bg-bg-hover focus-visible:outline-2 focus-visible:outline-action-primary'
              >
                <span className='text-sm font-semibold text-text-title'>{c.titolo}</span>
                {c.descrizione && <span className='mt-1 text-sm text-text-secondary'>{c.descrizione}</span>}
                {c.sezioni.length > 0 && (
                  <span className='mt-2 text-xs text-text-secondary'>{c.sezioni.length === 1 ? '1 compito' : `${c.sezioni.length} compiti`}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </div>
);

const GuidaPage: React.FC = () => {
  const { gruppo, capitolo } = useParams<{ gruppo?: string; capitolo?: string }>();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { gruppi, caricamento, errore, riprova } = useGuida();
  const [domanda, setDomanda] = useState('');
  const [indiceAperto, setIndiceAperto] = useState(false);

  const trovato = useMemo(() => trovaCapitolo(gruppi, gruppo, capitolo), [gruppi, gruppo, capitolo]);
  const risultati = useMemo(() => (domanda.trim() ? cercaNellaGuida(gruppi, domanda) : []), [gruppi, domanda]);
  const vicini = trovato ? viciniDi(gruppi, trovato.gruppo.key, trovato.capitolo.id) : null;

  // a ogni capitolo si parte dall'alto, o dalla sezione dell'indirizzo
  useEffect(() => {
    if (!trovato || domanda.trim()) return;
    const t = window.setTimeout(() => (hash ? scorriA(decodeURIComponent(hash.slice(1))) : window.scrollTo({ top: 0 })), 0);
    return () => window.clearTimeout(t);
  }, [trovato, hash, domanda]);

  const campo = <CampoRicercaGuida valore={domanda} onCambia={setDomanda} />;
  const risultatiRicerca = <RisultatiGuida domanda={domanda} risultati={risultati} onScegli={() => setDomanda('')} />;

  let contenuto: React.ReactNode;
  if (errore)
    contenuto = (
      <Alert variant='danger' title='Guida non disponibile'>
        {errore}{' '}
        <button type='button' className='underline' onClick={riprova}>
          Riprova
        </button>
      </Alert>
    );
  else if (caricamento && !gruppi.length) contenuto = <Attesa />;
  else if (!capitolo)
    contenuto = (
      <div className='space-y-6'>
        <div className='max-w-xl'>{campo}</div>
        {domanda.trim() ? risultatiRicerca : <Ingresso gruppi={gruppi} />}
      </div>
    );
  else if (!trovato)
    contenuto = (
      <Alert variant='warning' title='Capitolo non trovato'>
        Questo capitolo non c’è, oppure non riguarda il tuo ruolo. <Link to={percorsoCapitolo('')} className='underline'>Torna alla guida</Link>
      </Alert>
    );
  else
    contenuto = (
      <div className='flex gap-8'>
        <aside className='hidden w-64 shrink-0 lg:block'>
          <div className='sticky top-[calc(var(--edg-header-h,4rem)+1rem)] max-h-[calc(100vh-var(--edg-header-h,4rem)-var(--edg-footer-h,0px)-2rem)] space-y-4 overflow-y-auto pb-4'>
            {campo}
            <IndiceGuida gruppi={gruppi} attivo={{ gruppo: trovato.gruppo.key, capitolo: trovato.capitolo.id }} collegamenti onScegli={() => setDomanda('')} />
          </div>
        </aside>

        <article className='min-w-0 max-w-3xl flex-1 space-y-6'>
          {/* sotto i 1024 px: ricerca e indice sopra il testo */}
          <div className='flex gap-2 lg:hidden'>
            <div className='min-w-0 flex-1'>{campo}</div>
            <Button variant='outline' leftIcon={<BookOpen className='h-4 w-4' />} onClick={() => setIndiceAperto(true)}>
              Indice
            </Button>
          </div>

          {domanda.trim() ? (
            risultatiRicerca
          ) : (
            <>
              <nav aria-label='Percorso' className='text-xs font-semibold uppercase tracking-wide text-text-secondary'>
                <Link to={percorsoCapitolo('')} className='text-text-link hover:underline'>
                  Guida
                </Link>
                <span aria-hidden> › </span>
                {trovato.gruppo.nome}
              </nav>
              <TestoCapitolo capitolo={trovato.capitolo} onSezione={id => navigate({ hash: id }, { replace: true })} />

              {vicini && (vicini.prima || vicini.dopo) && (
                <nav aria-label='Altri capitoli' className='grid gap-3 border-t border-border-thin pt-6 sm:grid-cols-2'>
                  {vicini.prima ? (
                    <Link to={percorsoCapitolo(vicini.prima.gruppo.key, vicini.prima.capitolo.id)} className='rounded-lg border border-border-thin px-4 py-3 hover:bg-bg-hover'>
                      <span className='block text-xs text-text-secondary'>← Capitolo precedente</span>
                      <span className='block text-sm font-semibold text-text-title'>{vicini.prima.capitolo.titolo}</span>
                    </Link>
                  ) : (
                    <span />
                  )}
                  {vicini.dopo && (
                    <Link to={percorsoCapitolo(vicini.dopo.gruppo.key, vicini.dopo.capitolo.id)} className='rounded-lg border border-border-thin px-4 py-3 text-right hover:bg-bg-hover'>
                      <span className='block text-xs text-text-secondary'>Capitolo successivo →</span>
                      <span className='block text-sm font-semibold text-text-title'>{vicini.dopo.capitolo.titolo}</span>
                    </Link>
                  )}
                </nav>
              )}
            </>
          )}
        </article>

        <Sheet isOpen={indiceAperto} onOpenChange={setIndiceAperto} side='left' size='sm' title='Indice della guida'>
          <IndiceGuida
            gruppi={gruppi}
            attivo={{ gruppo: trovato.gruppo.key, capitolo: trovato.capitolo.id }}
            collegamenti
            onScegli={() => {
              setIndiceAperto(false);
              setDomanda('');
            }}
          />
        </Sheet>
      </div>
    );

  return (
    <div className='space-y-6'>
      <PageHeader
        title={trovato && !domanda.trim() ? trovato.capitolo.titolo : 'Guida'}
        subtitle={
          trovato && !domanda.trim()
            ? (trovato.capitolo.descrizione ?? 'Come fare, passo per passo.')
            : 'Come fare le cose nella piattaforma e nei tuoi moduli, passo per passo.'
        }
      />
      {contenuto}
    </div>
  );
};

export default GuidaPage;
