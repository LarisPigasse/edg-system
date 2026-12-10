// src/features/sistema/components/module-data/InviiModulo.tsx
//
// Invii automatici di un modulo in un tenant (2026-12-10), in una riga della
// scheda del tenant: partono, sono sospesi dal cliente o da EDG. Root li
// sospende o li riprende (solo la parte di EDG: quella del cliente è sua);
// sospendere chiede conferma. Solo per i moduli che dichiarano `invii` nel
// registro e già avviati nel tenant.
import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@edg/auth';
import { Button, ConfirmModal, useToast } from '@edg/ui';

import { cambiaInviiModulo, leggiInviiModulo } from '../../api/datiModuliApi';
import type { Sospensione, StatoInvii } from '../../types/invii';

const DATA = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
const dal = (s: Sospensione) => `dal ${DATA.format(new Date(s.il))}`;

/** "partono", "sospese dal cliente dal 10 dic 2026 (email)", "sospese da EDG…" */
function frase(s: StatoInvii): string {
  const parti: string[] = [];
  if (s.edg) parti.push(`sospese da EDG ${dal(s.edg)}${s.edg.email ? ` (${s.edg.email})` : ''}`);
  if (s.cliente) parti.push(`sospese dal cliente ${dal(s.cliente)}${s.cliente.email ? ` (${s.cliente.email})` : ''}`);
  if (parti.length) return parti.join(' · ');
  return s.attive ? 'partono' : 'solo nell’app (tenant demo)';
}

interface Props {
  modulo: string;
  nomeModulo: string;
  idTenant: number;
  nomeTenant: string;
}

const InviiModulo: React.FC<Props> = ({ modulo, nomeModulo, idTenant, nomeTenant }) => {
  const { isRoot } = useAuth();
  const toast = useToast();
  const [stato, setStato] = useState<StatoInvii | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [conferma, setConferma] = useState(false);
  const [inCorso, setInCorso] = useState(false);

  const leggi = useCallback(() => {
    leggiInviiModulo(modulo, idTenant)
      .then(s => {
        setStato(s);
        setErrore(null);
      })
      .catch(e => setErrore((e as Error).message));
  }, [modulo, idTenant]);
  useEffect(leggi, [leggi]);

  const cambia = async (sospese: boolean) => {
    setInCorso(true);
    try {
      setStato(await cambiaInviiModulo(modulo, idTenant, sospese));
      toast?.({ title: sospese ? `Email di ${nomeModulo} sospese per ${nomeTenant}` : `Email di ${nomeModulo} riprese per ${nomeTenant}` });
      setConferma(false);
    } catch (e) {
      toast?.danger({ title: sospese ? 'Email non sospese' : 'Email non riprese', description: (e as Error).message });
    } finally {
      setInCorso(false);
    }
  };

  if (errore) return <p className='text-xs text-text-warning'>Email: stato non disponibile ({errore})</p>;
  if (!stato) return null;
  const sospese = !!(stato.edg || stato.cliente);
  return (
    <div className='flex flex-wrap items-baseline gap-x-3 text-xs'>
      <p className={sospese ? 'text-text-warning' : 'text-text-primary'}>
        <span className='text-text-secondary'>Email: </span>
        {frase(stato)}
      </p>
      {isRoot && (stato.edg || stato.attive || stato.cliente) && (
        <Button variant='link' size='sm' className='h-auto! p-0! text-xs!' onClick={() => (stato.edg ? void cambia(false) : setConferma(true))} disabled={inCorso}>
          {stato.edg ? 'Riprendi' : 'Sospendi'}
        </Button>
      )}
      <ConfirmModal
        isOpen={conferma}
        onClose={() => setConferma(false)}
        onConfirm={() => void cambia(true)}
        isLoading={inCorso}
        title={`Sospendere le email di ${nomeModulo} per "${nomeTenant}"?`}
        message={`Gli avvisi restano nell’app del cliente, ma non partono email finché EDG non le riprende: il cliente lo vede e non può riattivarle da solo. Le email che nel frattempo sarebbero partite non verranno mandate nemmeno dopo. La sospensione finisce nelle Attività del cliente.`}
        confirmText='Sospendi'
        variant='warning'
      />
    </div>
  );
};

export default InviiModulo;
