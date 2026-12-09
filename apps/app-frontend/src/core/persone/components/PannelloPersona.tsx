// src/core/persone/components/PannelloPersona.tsx
//
// Nuovo account o modifica, nel pannello laterale (ADR136): nome e cognome,
// email, ruolo (con che cosa può fare) e, per il nuovo, la password scelta
// dall'amministratore. Sotto il titolo che cosa manca, o che si può salvare.
// Il proprio ruolo non si cambia. A ogni apertura riparte dai dati attuali.
import React, { useEffect, useState } from 'react';
import { Alert, Button, Input, RadioGroup, Sheet } from '@edg/ui';

import { NOMI_RUOLI } from '../constants';
import type { DatiPersona, Persona, RuoloPersona } from '../types';
import { datiIniziali, nomePersona, nomeRuolo, problemiPersona } from '../utils';
import { CampoPassword } from './CampoPassword';

interface Props {
  /** null: account nuovo */
  persona: Persona | null;
  aperto: boolean;
  inCorso: boolean;
  ruoli: RuoloPersona[];
  /** Raggiunto il limite: il nuovo account non si può creare */
  pieno: boolean;
  onChiudi: () => void;
  onSalva: (d: DatiPersona) => Promise<boolean>;
}

const maiuscola = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const PannelloPersona: React.FC<Props> = ({ persona, aperto, inCorso, ruoli, pieno, onChiudi, onSalva }) => {
  const [d, setD] = useState<DatiPersona>(() => datiIniziali(persona));
  useEffect(() => {
    if (aperto) setD(datiIniziali(persona));
  }, [aperto, persona]);

  const nuovo = !persona;
  const problemi = problemiPersona(d, nuovo);
  const imposta = (x: Partial<DatiPersona>) => setD(v => ({ ...v, ...x }));
  const salva = async () => {
    if (await onSalva(d)) onChiudi();
  };

  return (
    <Sheet
      isOpen={aperto}
      onOpenChange={o => !o && onChiudi()}
      title={persona ? `Modifica ${nomePersona(persona)}` : 'Nuovo account'}
      description={problemi.length ? maiuscola(problemi.join(', ')) : nuovo ? 'Tutto pronto: puoi creare l’account' : 'Puoi salvare'}
      size='xl'
      footer={
        <>
          <Button variant='secondary' onClick={onChiudi} disabled={inCorso}>
            Annulla
          </Button>
          <Button onClick={() => void salva()} disabled={problemi.length > 0 || (nuovo && pieno)} isLoading={inCorso} loadingText='Salvo…'>
            {nuovo ? 'Crea l’account' : 'Salva'}
          </Button>
        </>
      }
    >
      <div className='space-y-6'>
        {nuovo && pieno && (
          <Alert variant='warning' title='Numero massimo di account raggiunto'>
            Disattiva un account che non serve più o chiedi a EDG di aumentare il numero.
          </Alert>
        )}
        <div className='grid gap-4 sm:grid-cols-2'>
          <Input label='Nome' value={d.nome} onChange={e => imposta({ nome: e.target.value })} maxLength={64} autoComplete='off' />
          <Input label='Cognome' value={d.cognome} onChange={e => imposta({ cognome: e.target.value })} maxLength={64} autoComplete='off' />
          <div className='sm:col-span-2'>
            <Input
              label='Email'
              type='email'
              value={d.email}
              onChange={e => imposta({ email: e.target.value })}
              maxLength={256}
              required
              autoComplete='off'
              helperText='È il nome con cui la persona entra.'
            />
          </div>
        </div>

        {persona?.tu ? (
          <p className='text-sm text-text-secondary'>
            Il tuo ruolo è <strong className='text-text-primary'>{nomeRuolo(persona.ruolo?.nome)}</strong>: non puoi cambiarlo da solo.
          </p>
        ) : (
          <RadioGroup
            label='Ruolo'
            value={d.ruolo ? String(d.ruolo) : ''}
            onValueChange={v => imposta({ ruolo: Number(v) })}
            options={ruoli.map(r => ({ value: String(r.id), label: NOMI_RUOLI[r.nome] ?? r.nome, description: r.descrizione }))}
          />
        )}

        {nuovo && <CampoPassword valore={d.password ?? ''} onCambia={v => imposta({ password: v })} disabilitato={inCorso} />}
      </div>
    </Sheet>
  );
};
