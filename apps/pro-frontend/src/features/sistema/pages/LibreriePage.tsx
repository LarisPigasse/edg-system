// src/features/sistema/pages/LibreriePage.tsx
//
// SISTEMA › Librerie (ADR117 fase 7): le librerie dei moduli in sola lettura,
// per root e admin EDG ('sistema.tenant'). Il registro module-library dice
// quali moduli ne hanno una; senza modulo nell'indirizzo si apre la prima.
// Con più librerie, in testa compare la scelta. Il contenuto di ogni libreria
// (dati, filtri, intestazione) sta nel suo componente, caricato quando serve.
import React, { Suspense } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, ChevronRight, PageHeader, Skeleton } from '@edg/ui';

import { ROUTES, libreriaModulo } from '../../../config';
import { MODULE_LIBRERIE, libreriaDi } from '../components/module-library';

const Titolo: React.FC<{ nome: string }> = ({ nome }) => (
  <span className='inline-flex min-w-0 flex-wrap items-center gap-x-2'>
    Librerie
    <ChevronRight className='h-6 w-6 shrink-0 text-text-secondary' aria-hidden />
    <span className='text-text-primary'>{nome}</span>
  </span>
);

const LibreriePage: React.FC = () => {
  const { modulo } = useParams<{ modulo?: string }>();
  const navigate = useNavigate();
  const def = libreriaDi(modulo);

  if (!def) {
    return (
      <div className='space-y-6'>
        <PageHeader title='Librerie' />
        <Alert variant='warning' title='Libreria non trovata'>
          {modulo ? `Il modulo "${modulo}" non ha una libreria.` : 'Nessun modulo ha ancora una libreria.'}{' '}
          <button type='button' className='text-text-link hover:underline' onClick={() => navigate(ROUTES.SISTEMA_LIBRERIE)}>
            Torna alle librerie
          </button>
        </Alert>
      </div>
    );
  }

  const scelta =
    MODULE_LIBRERIE.length > 1 ? (
      <div className='flex flex-wrap gap-1' role='group' aria-label='Libreria del modulo'>
        {MODULE_LIBRERIE.map(l => (
          <Button
            key={l.modulo}
            size='sm'
            variant={l.modulo === def.modulo ? 'primary' : 'secondary'}
            aria-pressed={l.modulo === def.modulo}
            onClick={() => navigate(libreriaModulo(l.modulo))}
          >
            {l.nome}
          </Button>
        ))}
      </div>
    ) : undefined;

  const { Contenuto } = def;
  return (
    <Suspense
      fallback={
        <div className='space-y-4'>
          <Skeleton className='h-16 w-1/2' />
          <Skeleton className='h-96 w-full' />
        </div>
      }
    >
      <Contenuto key={def.modulo} titolo={<Titolo nome={def.nome} />} scelta={scelta} />
    </Suspense>
  );
};

export default LibreriePage;
