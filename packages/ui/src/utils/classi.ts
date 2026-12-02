// src/utils/classi.ts
//
// cn(): unisce le classi Tailwind e risolve i conflitti con tailwind-merge
// (revisione @edg/ui, blocco 2): fra due classi della stessa proprietà vince
// l'ultima scritta. Così una classe passata da fuori (className) sostituisce
// davvero quella interna del componente, e uno stato scritto dopo (errore,
// disabilitato, selezionato) vince su quello normale — prima decideva l'ordine
// alfabetico del CSS, non l'ordine nel codice, e servivano i "!".
//
// La configurazione insegna a tailwind-merge le classi proprie del tema EDG:
// - ombre e animazioni definite in index.css (@theme);
// - le classi tipografiche composte di typography.css (dimensione, peso e
//   colore insieme): gruppo a sé, così non tolgono né vengono tolte da text-*.
// - in Tailwind 4 leading-* vince comunque sull'interlinea di text-*
//   (variabile --tw-leading): una text-* scritta dopo NON deve togliere leading-*.
// Una nuova classe composta in typography.css va aggiunta qui.
import { extendTailwindMerge } from 'tailwind-merge';

export const TIPOGRAFIA_EDG = [
  'text-page-title',
  'text-page-subtitle',
  'text-section-title',
  'text-section-subtitle',
  'text-element-title',
  'text-element-description',
  'text-body',
  'text-body-sm',
  'text-label',
  'text-helper',
  'text-caption',
  'text-success',
  'text-warning',
  'text-danger',
  'text-info',
  'text-brand',
  'text-muted',
  'text-emphasis',
] as const;

const unisci = extendTailwindMerge<'tipografia-edg'>({
  override: {
    conflictingClassGroups: { 'font-size': [] },
  },
  extend: {
    theme: {
      shadow: ['themed-default', 'themed-inner', 'themed-sm', 'themed-md', 'themed-lg', 'themed-xl', 'themed-none'],
      animate: ['accordion-down', 'accordion-up', 'comparsa', 'shimmer', 'spinner-pulse'],
    },
    classGroups: {
      'tipografia-edg': [...TIPOGRAFIA_EDG],
    },
  },
});

/**
 * Combina classi CSS condizionalmente (stringhe, undefined, null, false, 0)
 * e risolve i conflitti fra classi Tailwind: a parità di proprietà vince l'ultima.
 */
export function cn(...inputs: (string | undefined | null | false | 0)[]): string {
  return unisci(...inputs.map(i => i || undefined));
}
