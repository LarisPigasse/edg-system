// packages/ui/src/components/info/markdown/Markdown.data.ts
import type { ComponentData } from '../../../types';

export const markdownData: ComponentData = {
  id: 'markdown',
  title: 'Markdown',
  description:
    'Testo da leggere scritto in un Markdown ridotto (es. la guida): titoli, paragrafi, elenchi anche annidati, riquadri di nota/consiglio/attenzione, tabelle e linee; in riga grassetto, corsivo, codice e collegamenti. Niente HTML nel testo.',
  category: 'data',
  importPath: 'import { Markdown, leggiMarkdown, testoDeiBlocchi, slugTitolo } from "@edg/ui";',
  origin: 'Custom Component',
  dependence: 'react-router-dom (collegamenti interni)',
  props: [
    { name: 'testo', type: 'string', description: 'Il testo Markdown.' },
    { name: 'blocchi', type: 'BloccoMarkdown[]', description: 'In alternativa: i blocchi già letti con leggiMarkdown (es. una sezione del testo).' },
    { name: 'percorso', type: '(href) => string', description: "Traduce un collegamento in un indirizzo dell'app (es. 'guida:vigilo/soggetti' → '/guida/vigilo/soggetti')." },
    { name: 'onLink', type: '(href, evento) => void', description: 'Clic su un collegamento interno; preventDefault per restare dove si è (es. in un pannello).' },
    { name: 'prefissoId', type: 'string', defaultValue: '""', description: 'Prefisso degli id dei titoli, se due testi stanno nella stessa pagina.' },
  ],
  examples: [
    {
      title: 'Un riquadro e una tabella',
      description: 'La riga di separazione della tabella decide l\'allineamento: --: a destra (colonne di numeri, intestazione compresa).',
      code: `<Markdown testo={\`## Registrare un rifornimento
1. Apri la scheda del mezzo.
2. Scegli **Azioni › Registra rifornimento**.

> [!consiglio] Dal telefono
> In I miei mezzi c'è il pulsante Rifornimento.

| Voce | Litri |
|---|--:|
| Carburante | 64 |\`} />`,
    },
  ],
  notes:
    "I titoli hanno come id il loro slug (slugTitolo): '## Registrare un rifornimento' → #registrare-un-rifornimento. Collegamenti: '/…' dal router, http(s)/mailto/tel in una nuova scheda, gli altri passano da percorso. testoDeiBlocchi dà il testo semplice per la ricerca.",
};
