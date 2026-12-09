// src/core/persone/pages/PersonePage.tsx
//
// "Persone e accessi" (ADR136): l'amministratore del cliente gestisce gli
// account della sua azienda. Nel menu utente, solo con account.persone;
// senza, la pagina lo dice e non legge nulla. In testa quanti account attivi
// su quanti possibili; il limite lo decide EDG.
import React, { useState } from 'react';
import { useAuth } from '@edg/auth';
import { Alert, Button, ConfirmModal, PageHeader, Plus } from '@edg/ui';

import { PannelloPassword } from '../components/PannelloPassword';
import { PannelloPersona } from '../components/PannelloPersona';
import { TabellaPersone } from '../components/TabellaPersone';
import { PERMESSO_PERSONE } from '../constants';
import { usePersone } from '../hooks/usePersone';
import type { Persona } from '../types';
import { nomePersona } from '../utils';

type Conferma = { tipo: 'disattiva' | 'elimina' | 'sessioni'; p: Persona } | null;

const TESTI_CONFERMA = {
  disattiva: {
    titolo: (p: Persona) => `Disattivare ${nomePersona(p)}?`,
    messaggio: 'Non potrà più entrare e le sue sessioni aperte si chiudono. I dati che ha inserito restano; potrai riattivarlo quando vuoi.',
    bottone: 'Disattiva',
    variante: 'warning' as const,
  },
  elimina: {
    titolo: (p: Persona) => `Eliminare ${nomePersona(p)}?`,
    messaggio: "L'account non è mai stato usato e si elimina per sempre. Se era collegato a una persona in un modulo, il collegamento si toglie.",
    bottone: 'Elimina',
    variante: 'danger' as const,
  },
  sessioni: {
    titolo: (p: Persona) => `Chiudere le sessioni di ${nomePersona(p)}?`,
    messaggio: 'Esce subito da tutti i dispositivi e dovrà entrare di nuovo con la sua password.',
    bottone: 'Chiudi le sessioni',
    variante: 'warning' as const,
  },
};

const Contenuto: React.FC = () => {
  const s = usePersone();
  const [pannello, setPannello] = useState<{ di: Persona | null; aperto: boolean }>({ di: null, aperto: false });
  const [password, setPassword] = useState<{ di: Persona | null; aperto: boolean }>({ di: null, aperto: false });
  const [conferma, setConferma] = useState<Conferma>(null);
  const e = s.elenco;

  const confermata = async () => {
    if (!conferma) return;
    const { tipo, p } = conferma;
    const ok = tipo === 'disattiva' ? await s.attivo(p, false) : tipo === 'elimina' ? await s.elimina(p) : await s.chiudiSessioni(p);
    if (ok) setConferma(null);
  };

  return (
    <div className='space-y-6'>
      <PageHeader
        title='Persone e accessi'
        subtitle='Gli account della tua azienda: chi può entrare e con quale ruolo.'
        onRefresh={() => void s.ricarica()}
        isLoading={s.caricamento}
        trailingActions={
          <Button leftIcon={<Plus className='h-4 w-4' />} onClick={() => setPannello({ di: null, aperto: true })} disabled={!e || s.pieno} aria-label='Nuovo account'>
            {/* sul telefono solo il +: il titolo resta su una riga */}
            <span className='hidden sm:inline'>Nuovo account</span>
          </Button>
        }
      />

      {s.errore ? (
        <Alert variant='danger' title='Persone non disponibili'>
          {s.errore}
        </Alert>
      ) : (
        <div className='space-y-3'>
          {e && (
            <p className='text-sm text-text-secondary'>
              <span className='font-semibold text-text-primary tabular-nums'>
                {e.attivi} di {e.limite}
              </span>{' '}
              {e.limite === 1 ? 'account attivo' : 'account attivi'}
              {e.voci.length > e.attivi && ` · ${e.voci.length - e.attivi === 1 ? '1 disattivato' : `${e.voci.length - e.attivi} disattivati`}`}
            </p>
          )}
          {s.pieno && (
            <Alert variant='info' title='Avete raggiunto il numero massimo di account'>
              Per aggiungere una persona disattiva un account che non serve più, oppure chiedi a EDG di aumentare il numero.
            </Alert>
          )}
          <TabellaPersone
            persone={e?.voci ?? []}
            caricamento={s.caricamento}
            onModifica={p => setPannello({ di: p, aperto: true })}
            onPassword={p => setPassword({ di: p, aperto: true })}
            onChiudiSessioni={p => setConferma({ tipo: 'sessioni', p })}
            onAttivo={(p, si) => (si ? void s.attivo(p, true) : setConferma({ tipo: 'disattiva', p }))}
            onElimina={p => setConferma({ tipo: 'elimina', p })}
          />
        </div>
      )}

      <PannelloPersona
        persona={pannello.di}
        aperto={pannello.aperto}
        inCorso={s.inCorso}
        ruoli={s.ruoli}
        pieno={s.pieno}
        onChiudi={() => setPannello(x => ({ ...x, aperto: false }))}
        onSalva={d => (pannello.di ? s.modifica(pannello.di, d) : s.crea(d))}
      />
      <PannelloPassword
        persona={password.di}
        aperto={password.aperto}
        inCorso={s.inCorso}
        onChiudi={() => setPassword(x => ({ ...x, aperto: false }))}
        onSalva={s.password}
      />
      <ConfirmModal
        isOpen={!!conferma}
        onClose={() => setConferma(null)}
        onConfirm={() => void confermata()}
        title={conferma ? TESTI_CONFERMA[conferma.tipo].titolo(conferma.p) : ''}
        message={conferma ? TESTI_CONFERMA[conferma.tipo].messaggio : ''}
        confirmText={conferma ? TESTI_CONFERMA[conferma.tipo].bottone : undefined}
        variant={conferma ? TESTI_CONFERMA[conferma.tipo].variante : undefined}
        isLoading={s.inCorso}
        loadingText='Un momento…'
      />
    </div>
  );
};

const PersonePage: React.FC = () => {
  const { hasPermission } = useAuth();
  if (!hasPermission(PERMESSO_PERSONE))
    return (
      <div className='space-y-6'>
        <PageHeader title='Persone e accessi' />
        <Alert variant='info' title='Pagina riservata'>
          Gli account della tua azienda li gestisce il suo amministratore.
        </Alert>
      </div>
    );
  return <Contenuto />;
};

export default PersonePage;
