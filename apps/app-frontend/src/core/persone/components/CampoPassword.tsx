// src/core/persone/components/CampoPassword.tsx
//
// La password scelta dall'amministratore per un'altra persona (ADR136):
// il campo, "Genera" (16 caratteri casuali che rispettano i requisiti) e
// "Copia", per comunicarla alla persona; sotto, i requisiti spuntati.
import React from 'react';
import { RequisitiPassword, generateSecurePassword } from '@edg/auth';
import { Button, Copy, PasswordInput, RefreshCw, useToast } from '@edg/ui';

import { LUNGHEZZA_PASSWORD } from '../constants';

interface Props {
  valore: string;
  onCambia: (v: string) => void;
  label?: string;
  disabilitato?: boolean;
}

export const CampoPassword: React.FC<Props> = ({ valore, onCambia, label = 'Password', disabilitato }) => {
  const toast = useToast();
  const copia = async () => {
    try {
      await navigator.clipboard.writeText(valore);
      toast?.({ title: 'Password copiata', description: 'Comunicala alla persona in modo sicuro.' });
    } catch {
      toast?.danger({ title: 'Copia non riuscita', description: 'Selezionala e copiala a mano.' });
    }
  };
  return (
    <div className='space-y-2'>
      <PasswordInput label={label} value={valore} onChange={e => onCambia(e.target.value)} autoComplete='new-password' required disabled={disabilitato} />
      <div className='flex flex-wrap gap-2'>
        <Button type='button' size='sm' variant='outline' leftIcon={<RefreshCw className='h-4 w-4' />} onClick={() => onCambia(generateSecurePassword(LUNGHEZZA_PASSWORD))} disabled={disabilitato}>
          Genera
        </Button>
        <Button type='button' size='sm' variant='outline' leftIcon={<Copy className='h-4 w-4' />} onClick={() => void copia()} disabled={disabilitato || !valore}>
          Copia
        </Button>
      </div>
      {valore && <RequisitiPassword password={valore} />}
    </div>
  );
};
