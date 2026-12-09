// src/core/persone/components/PannelloPassword.tsx
//
// Nuova password per un'altra persona (ADR136): la sceglie l'amministratore
// (o la genera) e la comunica; le sessioni aperte della persona si chiudono.
import React, { useEffect, useState } from 'react';
import { Button, Sheet } from '@edg/ui';

import type { Persona } from '../types';
import { nomePersona, problemiPassword } from '../utils';
import { CampoPassword } from './CampoPassword';

interface Props {
  persona: Persona | null;
  aperto: boolean;
  inCorso: boolean;
  onChiudi: () => void;
  onSalva: (p: Persona, password: string) => Promise<boolean>;
}

export const PannelloPassword: React.FC<Props> = ({ persona, aperto, inCorso, onChiudi, onSalva }) => {
  const [password, setPassword] = useState('');
  useEffect(() => {
    if (aperto) setPassword('');
  }, [aperto]);
  const problemi = problemiPassword(password);
  const salva = async () => {
    if (persona && (await onSalva(persona, password))) onChiudi();
  };

  return (
    <Sheet
      isOpen={aperto}
      onOpenChange={o => !o && onChiudi()}
      title={persona ? `Nuova password per ${nomePersona(persona)}` : 'Nuova password'}
      description='Comunicala alla persona. Le sue sessioni aperte si chiudono subito: entrerà con la nuova.'
      size='lg'
      footer={
        <>
          <Button variant='secondary' onClick={onChiudi} disabled={inCorso}>
            Annulla
          </Button>
          <Button onClick={() => void salva()} disabled={problemi.length > 0} isLoading={inCorso} loadingText='Salvo…'>
            Cambia la password
          </Button>
        </>
      }
    >
      <CampoPassword label='Nuova password' valore={password} onCambia={setPassword} disabilitato={inCorso} />
    </Sheet>
  );
};
