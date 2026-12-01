// src/features/sistema/components/module-library/vigilo/LibreriaVigilo.tsx
//
// La libreria di Vigilo in sola lettura (ADR117 fase 7): i settori in testa
// (un clic filtra), la ricerca nell'intestazione, poi una scheda per tipo di
// soggetto con le sue categorie in una fascia e i controlli in tabella. Il
// dettaglio di ogni voce si apre in un pannello laterale. Le voci si cambiano
// nei file della libreria di vigilo-service, mai da qui (ADR117).
import React, { useMemo, useState } from 'react';
import { Alert, Button, Input, PageHeader, Skeleton, Switch, Tabs, X, cn, type TabItem } from '@edg/ui';

import { TIPI_SOGGETTO_VIGILO } from '../../../constants/vigilo';
import { useLibreriaVigilo } from '../../../hooks/useLibreriaVigilo';
import type { GruppoLibreria, LibreriaVigilo as Libreria } from '../../../types/vigilo';
import { FILTRI_INIZIALI, filtraGruppo, haRitirate, type FiltriLibreria } from '../../../utils/libreriaVigilo';
import type { ContenutoLibreriaProps } from '../registry';
import { CategorieLibreria } from './CategorieLibreria';
import { PannelloVoce, type VoceAperta } from './PannelloVoce';
import { SettoriLibreria } from './SettoriLibreria';
import { TabellaControlli } from './TabellaControlli';

const somma = (l: Libreria, f: (g: GruppoLibreria) => number) => l.tipi.reduce((n, g) => n + f(g), 0);

/** Sotto il titolo: che cosa c'è e su quanti tenant si conta l'uso */
function sottotitolo(l: Libreria): string {
  const categorie = somma(l, g => g.categorie.filter(c => !c.ritirata).length);
  const controlli = somma(l, g => g.controlli.filter(c => !c.ritirato).length);
  const uso = l.tenantAvviati
    ? `uso su ${l.tenantAvviati} ${l.tenantAvviati === 1 ? 'tenant avviato' : 'tenant avviati'}, esclusi i demo`
    : 'nessun tenant ha ancora avviato Vigilo';
  return `${l.settori.length} settori, ${categorie} categorie e ${controlli} controlli, in sola lettura · ${uso}`;
}

const LibreriaVigilo: React.FC<ContenutoLibreriaProps> = ({ titolo, scelta }) => {
  const { libreria, errore, caricamento, ricarica } = useLibreriaVigilo();
  const [filtri, setFiltri] = useState<FiltriLibreria>(FILTRI_INIZIALI);
  // la voce resta impostata durante la chiusura del pannello (animazione)
  const [pannello, setPannello] = useState<{ voce: VoceAperta | null; aperto: boolean }>({ voce: null, aperto: false });
  const apri = (voce: VoceAperta) => setPannello({ voce, aperto: true });
  const cambia = (f: Partial<FiltriLibreria>) => setFiltri(x => ({ ...x, ...f }));

  const gruppi = useMemo(() => (libreria ? libreria.tipi.map(g => filtraGruppo(g, filtri)) : []), [libreria, filtri]);
  const ritirate = libreria ? haRitirate(libreria) : false;
  const settoreScelto = libreria?.settori.find(s => s.chiave === filtri.settore) ?? null;

  const schede: TabItem[] = gruppi.map(g => {
    const tipo = TIPI_SOGGETTO_VIGILO[g.tipo];
    return {
      id: g.tipo,
      icon: tipo.icona,
      label: (
        <span className='inline-flex items-center gap-2'>
          {tipo.plurale}
          <span className={cn('text-xs tabular-nums', g.controlli.length ? 'text-text-secondary' : 'text-text-disabled')}>{g.controlli.length}</span>
        </span>
      ),
      content: libreria && (
        <div className='space-y-4 pt-4'>
          {g.categorie.length > 0 && <CategorieLibreria categorie={g.categorie} onApri={c => apri({ tipo: 'categoria', soggetto: g.tipo, voce: c })} />}
          <TabellaControlli controlli={g.controlli} settori={libreria.settori} onApri={c => apri({ tipo: 'controllo', soggetto: g.tipo, voce: c })} />
        </div>
      ),
    };
  });

  const ricerca = (
    <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
      <div className='w-full sm:w-64'>
        <Input label='Cerca un controllo' value={filtri.testo} onChange={e => cambia({ testo: e.target.value })} maxLength={128} />
      </div>
      {ritirate && <Switch label='Mostra le ritirate' checked={filtri.ritirate} onCheckedChange={v => cambia({ ritirate: v })} />}
      {scelta}
    </div>
  );

  return (
    <div className='space-y-6'>
      <PageHeader
        title={titolo}
        subtitle={libreria ? sottotitolo(libreria) : undefined}
        actions={ricerca}
        onRefresh={() => void ricarica()}
        isLoading={caricamento}
      />

      {errore && (
        <Alert variant='danger' title='Impossibile leggere la libreria di Vigilo'>
          {errore}
        </Alert>
      )}

      {!libreria ? (
        !errore && (
          <div className='space-y-4'>
            <Skeleton className='h-20 w-full' />
            <Skeleton className='h-96 w-full' />
          </div>
        )
      ) : (
        <>
          <SettoriLibreria
            settori={libreria.settori}
            scelto={filtri.settore}
            tenantAvviati={libreria.tenantAvviati}
            onScegli={settore => cambia({ settore })}
          />
          <Tabs
            items={schede}
            actions={
              settoreScelto && (
                <Button size='sm' variant='link' leftIcon={<X className='h-4 w-4' />} onClick={() => cambia({ settore: null })}>
                  <span className='hidden sm:inline'>{settoreScelto.nome}: </span>tutti i settori
                </Button>
              )
            }
          />
          <PannelloVoce
            libreria={libreria}
            aperta={pannello.voce}
            isOpen={pannello.aperto}
            onApri={apri}
            onChiudi={() => setPannello(p => ({ ...p, aperto: false }))}
          />
        </>
      )}
    </div>
  );
};

export default LibreriaVigilo;
