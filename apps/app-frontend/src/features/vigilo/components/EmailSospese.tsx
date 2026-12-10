// src/features/vigilo/components/EmailSospese.tsx
//
// Avviso nelle pagine (Dashboard, Avvisi) quando le email automatiche di
// Vigilo sono sospese, così non restano spente per dimenticanza. Non compare
// se partono, se il servizio non risponde o nei tenant di prova.
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@edg/auth';
import { Alert } from '@edg/ui';

import { useInvii } from '../hooks/useInvii';
import { chiHaSospeso } from '../utils/invii';

export const EmailSospese: React.FC = () => {
  const { hasPermission } = useAuth();
  /** Chi ha vigilo.config vede dove riprenderle */
  const puoRiprendere = hasPermission('vigilo.config');
  const { stato } = useInvii({ sfondo: true });
  const chi = chiHaSospeso(stato);
  if (!chi) return null;
  return (
    <Alert variant='warning' title={chi === 'edg' ? 'Email degli avvisi sospese da EDG' : 'Email degli avvisi sospese'}>
      Gli avvisi si vedono qui nell’app, ma per ora non arrivano per email.{' '}
      {chi === 'edg' ? (
        'Per riattivarle rivolgiti all’assistenza EDG.'
      ) : puoRiprendere ? (
        <>
          Si riprendono da <Link to='/vigilo/configurazione' className='font-medium underline'>Configurazione</Link>.
        </>
      ) : (
        'Le ha sospese l’amministratore della tua azienda.'
      )}
    </Alert>
  );
};
