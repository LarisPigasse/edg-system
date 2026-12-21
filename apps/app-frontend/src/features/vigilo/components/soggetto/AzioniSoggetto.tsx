// src/features/vigilo/components/soggetto/AzioniSoggetto.tsx
//
// Tutte le azioni sul soggetto in un menu "Azioni", a destra sulla riga delle
// schede (visibile qualunque scheda sia aperta):
//   Aggiungi scadenza     pannello laterale: controllo o promemoria
//   Registra rifornimento veicoli, macchine e attrezzature (tappa 2): il
//                         pannello lo apre la pagina (onRifornimento)
//   Segnala un guasto     mezzi, attrezzature e sedi: pannello laterale (B10a)
//   Assegna…              mezzi e persone (2026-12-21): il pannello lo apre la
//                         pagina (onAssegna)
//   ─────────
//   Modifica              pannello laterale con il modulo
//   Account collegato     solo persone: pannello laterale (B9b)
//   Sospendi / Riattiva   sospendere chiede conferma (le scadenze continuano)
//   ─────────
//   Archivia (in rosso)   conferma: le scadenze aperte si chiudono, le
//                         assegnazioni in corso terminano
//   Ripristina            conferma: riapre le scadenze chiuse
//                         dall'archiviazione, con le loro date
// Dopo Sospendi e Archivia il toast offre "Annulla" per qualche secondo
// (useSoggetto). Riattiva non chiede conferma.
import React, { useState } from 'react';
import {
  ActionMenu,
  Archive,
  ArchiveRestore,
  Button,
  ChevronDown,
  ConfirmModal,
  Fuel,
  Pause,
  Pencil,
  Play,
  Plus,
  User,
  UserPlus,
  Wrench,
  type Action,
  type ConfirmVariant,
} from '@edg/ui';

import { etichettaStato } from '../../constants/statiSoggetto';
import { TIPI } from '../../constants/tipiSoggetto';
import { TIPI_CON_GUASTI } from '../../types/valori';
import { SegnalaGuasto } from '../guasti/SegnalaGuasto';
import type { DatiSoggetto, Soggetto, StatoSoggetto } from '../../types/soggetti';
import type { Scadenza } from '../../types/scadenze';
import { AggiungiScadenza } from './AggiungiScadenza';
import { ModificaSoggetto } from './ModificaSoggetto';
import { PannelloAccountPersona } from './PannelloAccountPersona';

type Conferma = 'sospendi' | 'archivia' | 'ripristina';

interface Props {
  s: Soggetto;
  inCorso: boolean;
  onStato: (stato: StatoSoggetto) => Promise<boolean>;
  onModifica: (dati: Omit<DatiSoggetto, 'tipo'>) => Promise<boolean>;
  /** Le scadenze aperte: i loro controlli non si propongono fra quelli da aggiungere */
  scadenze: Scadenza[];
  onAggiungi: React.ComponentProps<typeof AggiungiScadenza>['onAggiungi'];
  /** Dopo un cambio fatto in un pannello proprio (account collegato, B9b) */
  onRicarica: () => void;
  /** Giorni proposti per riparare un guasto (dal profilo) */
  giorniRiparazione: number;
  /** Guasto segnalato: aprirne il pannello (su Registra se già riparato) */
  onGuasto: (uuid: string, giaRiparato: boolean) => void;
  /** Solo per i mezzi non archiviati: apre il modulo del rifornimento */
  onRifornimento?: () => void;
  /** Mezzi e persone: apre il pannello della nuova assegnazione */
  onAssegna?: () => void;
}

interface TestoConferma {
  titolo: string;
  messaggio: string;
  bottone: string;
  stato: StatoSoggetto;
  variante: ConfirmVariant;
}

function testi(s: Soggetto): Record<Conferma, TestoConferma> {
  const aperte = s.scadenze?.aperte ?? 0;
  const lo = TIPI[s.tipo].femminile ? 'la' : 'lo';
  return {
    sospendi: {
      titolo: `Sospendere ${s.nome}?`,
      messaggio: `Resta in Vigilo e le sue scadenze continuano: indica solo che è momentaneamente fuori uso (ad esempio in officina o in aspettativa). Potrai riattivar${lo} quando vuoi.`,
      bottone: 'Sospendi',
      stato: 'fermo',
      variante: 'warning',
    },
    archivia: {
      titolo: `Archiviare ${s.nome}?`,
      messaggio: `Esce dalle scadenze: ${
        aperte === 1
          ? 'la scadenza aperta si chiude'
          : aperte > 1
            ? `le ${aperte} scadenze aperte si chiudono`
            : 'non ha scadenze aperte'
      } e le assegnazioni in corso terminano. Lo storico resta; ripristinando${lo} le scadenze tornano con le loro date, le assegnazioni no.`,
      bottone: 'Archivia',
      stato: 'dismesso',
      variante: 'danger',
    },
    ripristina: {
      titolo: `Ripristinare ${s.nome}?`,
      messaggio: `Torna ${etichettaStato('in-servizio', s.tipo).toLowerCase()} con le scadenze che aveva, alle loro date. Le assegnazioni terminate con l'archiviazione non tornano: se servono, vanno rifatte.`,
      bottone: 'Ripristina',
      stato: 'in-servizio',
      variante: 'success',
    },
  };
}

export const AzioniSoggetto: React.FC<Props> = ({
  s,
  inCorso,
  onStato,
  onModifica,
  scadenze,
  onAggiungi,
  onRicarica,
  giorniRiparazione,
  onGuasto,
  onRifornimento,
  onAssegna,
}) => {
  const [modifica, setModifica] = useState(false);
  const [guasto, setGuasto] = useState(false);
  const conGuasti = s.stato !== 'dismesso' && TIPI_CON_GUASTI.includes(s.tipo);
  const [account, setAccount] = useState(false);
  const [aggiungi, setAggiungi] = useState(false);
  const [conferma, setConferma] = useState<Conferma | null>(null);
  const c = conferma ? testi(s)[conferma] : null;
  const conAssegna = !!onAssegna && s.stato !== 'dismesso';

  const icona = (I: typeof Pencil) => <I className='h-4 w-4' />;
  const azioni: Action[] = [
    // su un soggetto archiviato non si aggiungono scadenze
    ...(s.stato !== 'dismesso'
      ? [{ id: 'aggiungi', label: 'Aggiungi scadenza', icon: icona(Plus), onClick: () => setAggiungi(true), divider: !conGuasti && !onRifornimento && !conAssegna }]
      : []),
    ...(onRifornimento && s.stato !== 'dismesso'
      ? [{ id: 'rifornimento', label: 'Registra rifornimento', icon: icona(Fuel), onClick: onRifornimento, divider: !conGuasti && !conAssegna }]
      : []),
    ...(conGuasti ? [{ id: 'guasto', label: 'Segnala un guasto', icon: icona(Wrench), onClick: () => setGuasto(true), divider: !conAssegna }] : []),
    ...(conAssegna
      ? [{ id: 'assegna', label: s.tipo === 'persona' ? 'Assegna un mezzo…' : 'Assegna a una persona…', icon: icona(UserPlus), onClick: () => onAssegna?.(), divider: true }]
      : []),
    { id: 'modifica', label: 'Modifica', icon: icona(Pencil), onClick: () => setModifica(true), divider: s.stato === 'dismesso' && s.tipo !== 'persona' },
    // una persona si collega al suo account (B9b)
    ...(s.tipo === 'persona' ? [{ id: 'account', label: 'Account collegato', icon: icona(User), onClick: () => setAccount(true), divider: s.stato === 'dismesso' }] : []),
    ...(s.stato === 'in-servizio'
      ? [{ id: 'sospendi', label: 'Sospendi', icon: icona(Pause), onClick: () => setConferma('sospendi'), divider: true }]
      : s.stato === 'fermo'
        ? [{ id: 'riattiva', label: 'Riattiva', icon: icona(Play), onClick: () => void onStato('in-servizio'), divider: true }]
        : []),
    s.stato === 'dismesso'
      ? { id: 'ripristina', label: 'Ripristina', icon: icona(ArchiveRestore), onClick: () => setConferma('ripristina') }
      : { id: 'archivia', label: 'Archivia', icon: icona(Archive), variant: 'danger' as const, onClick: () => setConferma('archivia') },
  ];

  return (
    <>
      <ActionMenu
        actions={azioni}
        align='end'
        trigger={
          <Button size='sm' variant='secondary' disabled={inCorso} rightIcon={<ChevronDown className='h-4 w-4' />}>
            Azioni
          </Button>
        }
      />
      <ConfirmModal
        isOpen={!!c}
        onClose={() => setConferma(null)}
        onConfirm={async () => {
          if (c && (await onStato(c.stato))) setConferma(null);
        }}
        title={c?.titolo ?? ''}
        message={c?.messaggio ?? ''}
        confirmText={c?.bottone}
        cancelText='Annulla'
        variant={c?.variante}
        isLoading={inCorso}
        loadingText='Un momento…'
      />
      <ModificaSoggetto s={s} aperto={modifica} inCorso={inCorso} onChiudi={() => setModifica(false)} onSalva={onModifica} />
      <AggiungiScadenza
        s={s}
        aperte={scadenze}
        aperto={aggiungi}
        modoIniziale='controllo'
        inCorso={inCorso}
        onChiudi={() => setAggiungi(false)}
        onAggiungi={onAggiungi}
      />
      {conGuasti && (
        <SegnalaGuasto
          soggetto={s}
          aperto={guasto}
          giorniRiparazione={giorniRiparazione}
          onChiudi={() => setGuasto(false)}
          onSegnalato={onGuasto}
        />
      )}
      {s.tipo === 'persona' && <PannelloAccountPersona s={s} aperto={account} onChiudi={() => setAccount(false)} onSalvato={onRicarica} />}
    </>
  );
};
