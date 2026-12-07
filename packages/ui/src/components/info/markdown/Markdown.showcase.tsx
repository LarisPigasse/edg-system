// packages/ui/src/components/info/markdown/Markdown.showcase.tsx
import React from 'react';

import { TitledSurface } from '../../layout';
import Markdown from './Markdown';

const ESEMPIO = `## Registrare un rifornimento

Dalla scheda del mezzo scegli **Azioni › Registra rifornimento**, poi:

1. scegli la voce (*Carburante*, *AdBlue*, *Pedaggi* o *Altro*);
2. scrivi l'importo e, per il carburante, i litri;
3. se lo conosci, scrivi il contatore dei km:
   - diventa una lettura del contatore;
   - se è più bassa dell'ultima, Vigilo te lo dice.

> [!consiglio] Dal telefono
> In **I miei mezzi** c'è il pulsante Rifornimento: lo scontrino si fotografa dopo aver salvato.

> [!attenzione]
> Un rifornimento già registrato si corregge, non si registra di nuovo.

| Voce | Litri | Importo |
|---|--:|--:|
| Carburante | 64 | 112,00 € |
| AdBlue | 8 | 9,60 € |

Vedi anche [Spese e consumi](/vigilo) e la [documentazione esterna](https://example.com).`;

export const MarkdownShowcase: React.FC = () => (
  <div className='space-y-8'>
    <TitledSurface title='Un capitolo della guida' variant='primary' padding='lg'>
      <Markdown testo={ESEMPIO} className='max-w-3xl' />
    </TitledSurface>
  </div>
);
