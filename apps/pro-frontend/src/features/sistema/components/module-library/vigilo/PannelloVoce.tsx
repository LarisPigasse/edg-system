// src/features/sistema/components/module-library/vigilo/PannelloVoce.tsx
//
// Il dettaglio di una voce della libreria in un pannello laterale, in sola
// lettura: per un controllo tutte le regole in parole (scritte dal servizio),
// per una categoria campi, contatori e i controlli che le si applicano. Dalle
// categorie di un controllo si passa alla categoria e viceversa, nello stesso
// pannello.
import React, { useEffect, useRef } from 'react';
import { Alert, Badge, Sheet, cn } from '@edg/ui';

import { NATURE_VIGILO, TIPI_SOGGETTO_VIGILO } from '../../../constants/vigilo';
import type { CategoriaVigilo, ControlloVigilo, LibreriaVigilo, SettoreVigilo, TipoSoggettoVigilo } from '../../../types/vigilo';
import { categoriaDi, controlliDellaCategoria, testoSettore, testoUso } from '../../../utils/libreriaVigilo';
import { IconaNome } from './IconaNome';

/** La voce aperta nel pannello */
export type VoceAperta =
  | { tipo: 'controllo'; soggetto: TipoSoggettoVigilo; voce: ControlloVigilo }
  | { tipo: 'categoria'; soggetto: TipoSoggettoVigilo; voce: CategoriaVigilo };

interface Props {
  libreria: LibreriaVigilo;
  aperta: VoceAperta | null;
  isOpen: boolean;
  onApri: (v: VoceAperta) => void;
  onChiudi: () => void;
}

/** Una riga etichetta / valore; un valore vuoto non si mostra */
const Riga: React.FC<{ etichetta: string; children: React.ReactNode }> = ({ etichetta, children }) =>
  children ? (
    <>
      <dt className='text-sm text-text-secondary'>{etichetta}</dt>
      <dd className='text-sm text-text-primary'>{children}</dd>
    </>
  ) : null;

const Sezione: React.FC<{ titolo: string; children: React.ReactNode }> = ({ titolo, children }) => (
  <section className='space-y-2'>
    <h3 className='text-xs font-semibold uppercase tracking-wide text-text-secondary'>{titolo}</h3>
    {children}
  </section>
);

const Voci: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <dl className='grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-[minmax(8rem,auto)_1fr] sm:gap-y-2'>{children}</dl>
);

/** Un collegamento a un'altra voce, nello stesso pannello */
const Collegamento: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button
    type='button'
    onClick={onClick}
    className='rounded-sm text-left text-text-link hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action-primary'
  >
    {children}
  </button>
);

const SettoriDellaVoce: React.FC<{ settori: SettoreVigilo[]; della: { chiave: string; preselezionata: boolean }[] }> = ({ settori, della }) => {
  const presenti = settori.filter(s => della.some(d => d.chiave === s.chiave));
  if (!presenti.length) return <p className='text-sm text-text-secondary'>Nessun settore la propone: si aggiunge solo a mano.</p>;
  return (
    <ul className='space-y-1.5'>
      {presenti.map(s => {
        const d = della.find(x => x.chiave === s.chiave)!;
        return (
          <li key={s.chiave} className='flex items-center gap-2 text-sm'>
            <span
              className={cn(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-md',
                d.preselezionata ? 'bg-bg-selected text-text-link' : 'border border-border-default text-text-secondary'
              )}
            >
              <IconaNome nome={s.icona} className='h-3.5 w-3.5' />
            </span>
            <span className='text-text-primary'>{s.nome}</span>
            <span className='text-text-secondary'>· {testoSettore(d)}</span>
          </li>
        );
      })}
    </ul>
  );
};

const Segni: React.FC<{ versione: number; ritirata: boolean; inUso: number; avviati: number }> = ({ versione, ritirata, inUso, avviati }) => (
  <div className='flex flex-wrap items-center gap-2 text-sm text-text-secondary'>
    <Badge variant='info' text={`versione ${versione}`} />
    {ritirata && <Badge variant='warning' text='ritirata dalla libreria' />}
    <span>{testoUso(inUso, avviati)}</span>
  </div>
);

const DettaglioControllo: React.FC<{ l: LibreriaVigilo; c: ControlloVigilo; soggetto: TipoSoggettoVigilo; onApri: Props['onApri'] }> = ({
  l,
  c,
  soggetto,
  onApri,
}) => {
  const apriCategoria = (chiave: string) => {
    const voce = categoriaDi(l, chiave);
    if (voce) onApri({ tipo: 'categoria', soggetto, voce });
  };
  return (
    <div className='space-y-6'>
      <Segni versione={c.versione} ritirata={c.ritirato} inUso={c.inUso} avviati={l.tenantAvviati} />
      {c.novita && (
        <Alert variant='info' title={`Novità della versione ${c.versione}`}>
          {c.novita}
        </Alert>
      )}
      {c.descrizione && <p className='text-sm text-text-primary'>{c.descrizione}</p>}
      <Sezione titolo='A chi si applica'>
        <Voci>
          <Riga etichetta='Categorie'>
            {c.categorie.length ? (
              <span className='flex flex-wrap gap-x-3 gap-y-1'>
                {c.categorie.map(k => (
                  <Collegamento key={k.chiave} onClick={() => apriCategoria(k.chiave)}>
                    {k.nome}
                  </Collegamento>
                ))}
              </span>
            ) : (
              `tutte: ${TIPI_SOGGETTO_VIGILO[soggetto].plurale.toLowerCase()} di ogni categoria`
            )}
          </Riga>
          <Riga etichetta='Scadenze'>{c.testi.automatico}</Riga>
        </Voci>
      </Sezione>
      <Sezione titolo='Regole'>
        <Voci>
          <Riga etichetta='Cadenza'>{c.frasi.cadenza}</Riga>
          <Riga etichetta='Preavvisi'>{c.frasi.preavvisi}</Riga>
          <Riga etichetta='Tolleranza'>{c.frasi.tolleranza}</Riga>
          <Riga etichetta='Avvisi a'>{c.testi.destinatari}</Riga>
          <Riga etichetta='Rinnovo'>{c.testi.rinnovo}</Riga>
          <Riga etichetta='Rinvio'>{c.testi.rinvio}</Riga>
          <Riga etichetta='Alla registrazione'>{c.testi.registrazione}</Riga>
        </Voci>
      </Sezione>
      {(c.riferimentoNormativo || c.note) && (
        <Sezione titolo='Riferimenti'>
          <Voci>
            <Riga etichetta='Norma'>{c.riferimentoNormativo}</Riga>
            <Riga etichetta='Note'>{c.note}</Riga>
          </Voci>
        </Sezione>
      )}
      <Sezione titolo='Settori'>
        <SettoriDellaVoce settori={l.settori} della={c.settori} />
      </Sezione>
    </div>
  );
};

const DettaglioCategoria: React.FC<{ l: LibreriaVigilo; c: CategoriaVigilo; soggetto: TipoSoggettoVigilo; onApri: Props['onApri'] }> = ({
  l,
  c,
  soggetto,
  onApri,
}) => {
  const controlli = controlliDellaCategoria(l, c);
  return (
    <div className='space-y-6'>
      <Segni versione={c.versione} ritirata={c.ritirata} inUso={c.inUso} avviati={l.tenantAvviati} />
      {c.novita && (
        <Alert variant='info' title={`Novità della versione ${c.versione}`}>
          {c.novita}
        </Alert>
      )}
      {c.descrizione && <p className='text-sm text-text-primary'>{c.descrizione}</p>}
      <Sezione titolo='Soggetti della categoria'>
        <Voci>
          <Riga etichetta='Campi'>{c.testi.campi}</Riga>
          <Riga etichetta='Contatori'>{c.testi.contatori}</Riga>
        </Voci>
      </Sezione>
      <Sezione titolo={`Controlli della categoria (${controlli.length})`}>
        {controlli.length ? (
          <ul className='space-y-1'>
            {controlli.map(k => (
              <li key={k.chiave} className='flex items-baseline gap-2 text-sm'>
                <span className='w-10 shrink-0 tabular-nums text-text-secondary'>{k.codice ?? ''}</span>
                <Collegamento onClick={() => onApri({ tipo: 'controllo', soggetto, voce: k })}>{k.nome}</Collegamento>
                {k.ritirato && <Badge variant='default' text='ritirato' />}
              </li>
            ))}
          </ul>
        ) : (
          <p className='text-sm text-text-secondary'>Nessun controllo dedicato: valgono quelli per tutti i soggetti del tipo.</p>
        )}
      </Sezione>
      <Sezione titolo='Settori'>
        <SettoriDellaVoce settori={l.settori} della={c.settori} />
      </Sezione>
    </div>
  );
};

export const PannelloVoce: React.FC<Props> = ({ libreria, aperta, isOpen, onApri, onChiudi }) => {
  // passando a un'altra voce nello stesso pannello si riparte dall'alto
  const inizio = useRef<HTMLDivElement>(null);
  useEffect(() => {
    inizio.current?.scrollIntoView({ block: 'start' });
  }, [aperta?.voce.chiave]);

  const plurale = aperta ? TIPI_SOGGETTO_VIGILO[aperta.soggetto].plurale : '';
  const descrizione = !aperta
    ? undefined
    : aperta.tipo === 'controllo'
      ? [aperta.voce.codice, NATURE_VIGILO[aperta.voce.natura], plurale].filter(Boolean).join(' · ')
      : `Categoria · ${plurale}`;
  return (
    <Sheet
      isOpen={isOpen}
      onOpenChange={o => !o && onChiudi()}
      title={aperta?.voce.nome}
      description={descrizione}
      className='w-full! sm:max-w-xl!'
    >
      {aperta && (
        <div ref={inizio} className='scroll-mt-6'>
          {aperta.tipo === 'controllo' ? (
            <DettaglioControllo l={libreria} c={aperta.voce} soggetto={aperta.soggetto} onApri={onApri} />
          ) : (
            <DettaglioCategoria l={libreria} c={aperta.voce} soggetto={aperta.soggetto} onApri={onApri} />
          )}
        </div>
      )}
    </Sheet>
  );
};
