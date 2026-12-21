// src/features/vigilo/components/assegnazioni/PannelloAssegnazione.tsx
//
// Nuova assegnazione o modifica (2026-12-21), nel pannello laterale.
// Nuova, dal mezzo: si sceglie la persona; dalla persona: il mezzo (veicoli,
// macchine e attrezzature non archiviati). Dal (oggi), Fino al (vuoto = in
// corso), note. Se il mezzo è già in uso da altri il giorno di inizio, la
// casella "Termina l'assegnazione a …" (già spuntata: è il cambio di
// conducente) li fa terminare il giorno prima; chi condivide il mezzo la
// toglie. In modifica le due parti restano: si cambiano date e note.
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Checkbox, DatePicker, Select, Sheet, Skeleton, TextArea } from '@edg/ui';

import { leggiAssegnazioni, leggiMezziAssegnabili, leggiPersone } from '../../api/soggetti';
import { LIMITI_ASSEGNAZIONE } from '../../constants/assegnazioni';
import type { useModuloAssegnazione } from '../../hooks/useModuloAssegnazione';
import type { RiferimentoSoggetto } from '../../types/scadenze';
import type { Assegnazione } from '../../types/soggetti';
import { daTerminare, elencoNomi, giornoPrima } from '../../utils/assegnazioni';
import { aGiorno, daGiorno, giornoCon, oggiLocale } from '../../utils/giorni';

interface Props {
  aperto: boolean;
  onChiudi: () => void;
  onSalvato: () => void;
  /** Il soggetto della scheda: un mezzo, o una persona (comePersona) */
  da: Pick<RiferimentoSoggetto, 'uuid' | 'nome' | 'identificativo'>;
  comePersona: boolean;
  /** In modifica: l'assegnazione; assente = nuova */
  assegnazione?: Assegnazione | null;
  m: ReturnType<typeof useModuloAssegnazione>;
}

const etichetta = (r: RiferimentoSoggetto) =>
  [r.nome, r.identificativo].filter(Boolean).join(' · ') + (r.stato === 'fermo' ? ' (sospeso)' : '');

export const PannelloAssegnazione: React.FC<Props> = ({ aperto, onChiudi, onSalvato, da, comePersona, assegnazione, m }) => {
  const [scelte, setScelte] = useState<RiferimentoSoggetto[] | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [altro, setAltro] = useState('');
  const [dal, setDal] = useState(oggiLocale());
  const [al, setAl] = useState('');
  const [note, setNote] = useState('');
  const [termina, setTermina] = useState(true);
  /** Le assegnazioni del mezzo, per il cambio di conducente */
  const [delMezzo, setDelMezzo] = useState<Assegnazione[]>([]);

  const nuova = !assegnazione;
  const mezzo = comePersona ? altro : da.uuid;
  const persona = comePersona ? da.uuid : altro;

  // a ogni apertura: da capo o i dati dell'assegnazione; per una nuova, le scelte
  useEffect(() => {
    if (!aperto) return;
    setAltro('');
    setDal(assegnazione?.dal ?? oggiLocale());
    setAl(assegnazione?.al ?? '');
    setNote(assegnazione?.note ?? '');
    setTermina(true);
    setErrore(null);
    if (assegnazione) return;
    setScelte(null);
    (comePersona ? leggiMezziAssegnabili() : leggiPersone())
      .then(setScelte)
      .catch(e => setErrore((e as Error).message));
  }, [aperto, assegnazione, comePersona]);

  // chi usa già il mezzo (solo per una nuova): si rilegge al cambio del mezzo
  useEffect(() => {
    setDelMezzo([]);
    if (!aperto || !nuova || !mezzo) return;
    let valido = true;
    leggiAssegnazioni({ soggetto: mezzo })
      .then(r => valido && setDelMezzo(r))
      .catch(() => valido && setDelMezzo([]));
    return () => {
      valido = false;
    };
  }, [aperto, nuova, mezzo]);

  const lasciano = useMemo(() => (nuova && persona && dal ? daTerminare(delMezzo, dal, persona) : []), [nuova, persona, dal, delMezzo]);
  const erroreAl = al && dal && al < dal ? 'Non prima dell’inizio' : undefined;
  const pronto = !!dal && !erroreAl && (!nuova || !!altro);

  const salva = async () => {
    if (!pronto || m.inCorso) return;
    const datiComuni = { dal, al: al || null, note: note.trim() || null };
    const ok = assegnazione
      ? await m.modifica(assegnazione, datiComuni)
      : await m.crea({ soggetto: mezzo, persona, ...datiComuni, terminaAltre: termina && lasciano.length > 0 });
    if (ok) {
      onChiudi();
      onSalvato();
    }
  };

  const titolo = assegnazione ? 'Modifica l’assegnazione' : comePersona ? 'Assegna un mezzo' : 'Assegna a una persona';
  const descrizione = assegnazione
    ? `${assegnazione.soggetto?.nome ?? ''} a ${assegnazione.persona?.nome ?? ''}`
    : comePersona
      ? `Un mezzo che ${da.nome} usa: le sue scadenze e i suoi avvisi arrivano anche a ${da.nome}.`
      : `Chi usa ${[da.nome, da.identificativo].filter(Boolean).join(' · ')}: riceve gli avvisi delle sue scadenze.`;

  return (
    <Sheet
      isOpen={aperto}
      onOpenChange={o => !o && !m.inCorso && onChiudi()}
      title={titolo}
      description={descrizione}
      size='lg'
      footer={
        <>
          <Button variant='secondary' onClick={onChiudi} disabled={m.inCorso}>
            Annulla
          </Button>
          <Button onClick={() => void salva()} disabled={!pronto} isLoading={m.inCorso} loadingText='Salvo…'>
            {nuova ? 'Assegna' : 'Salva'}
          </Button>
        </>
      }
    >
      <form
        className='space-y-5'
        onSubmit={e => {
          e.preventDefault();
          void salva();
        }}
      >
        {errore && (
          <Alert variant='danger' title={comePersona ? 'Mezzi non letti' : 'Persone non lette'}>
            {errore}
          </Alert>
        )}
        {nuova &&
          (scelte === null ? (
            !errore && <Skeleton className='h-12 w-full' />
          ) : scelte.length === 0 ? (
            <Alert variant='info'>{comePersona ? 'Non ci sono mezzi da assegnare.' : 'Non ci sono persone: aggiungile da Soggetti.'}</Alert>
          ) : (
            <Select
              label={comePersona ? 'Mezzo' : 'Persona'}
              placeholder={comePersona ? 'Scegli il mezzo' : 'Scegli la persona'}
              value={altro}
              onValueChange={setAltro}
              options={scelte.map(r => ({ value: r.uuid, label: etichetta(r) }))}
            />
          ))}
        <div className='grid gap-4 sm:grid-cols-2'>
          <DatePicker label='Dal' value={dal ? daGiorno(dal) : undefined} onChange={d => setDal(d ? aGiorno(d) : '')} required />
          <DatePicker
            label='Fino al'
            value={al ? daGiorno(al) : undefined}
            onChange={d => setAl(d ? aGiorno(d) : '')}
            minDate={dal ? daGiorno(dal) : undefined}
            error={erroreAl}
            helperText='Vuoto: in corso, senza fine'
          />
        </div>
        {lasciano.length > 0 && (
          <Checkbox
            checked={termina}
            onCheckedChange={v => setTermina(v === true)}
            label={`Termina l’assegnazione a ${elencoNomi(lasciano.map(a => a.persona?.nome ?? 'persona'))} ${giornoCon('a', giornoPrima(dal))}`}
            description='È il cambio di conducente. Toglila se il mezzo resta condiviso.'
          />
        )}
        <TextArea label='Note' value={note} onChange={e => setNote(e.target.value)} maxLength={LIMITI_ASSEGNAZIONE.note} minRows={2} autoResize />
      </form>
    </Sheet>
  );
};
