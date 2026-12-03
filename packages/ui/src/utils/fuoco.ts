// src/utils/fuoco.ts
//
// Il fuoco all'apertura di Modal e Sheet sui dispositivi touch.
//
// Radix porta il fuoco sul primo elemento del dialog: con mouse e tastiera è
// giusto (si scrive subito), ma su un telefono il primo campo apre la
// tastiera, che copre metà del pannello prima ancora di averlo letto. Su un
// puntatore "grossolano" (il dito) il fuoco va al pannello stesso: resta
// dentro il dialog (Tab e lettori di schermo funzionano) senza tastiera.
// Con mouse e tastiera non cambia niente.

/** Per onOpenAutoFocus di Modal e Sheet */
export const fuocoSenzaTastiera = (event: Event): void => {
  if (typeof window === 'undefined' || !window.matchMedia?.('(pointer: coarse)').matches) return;
  event.preventDefault();
  const pannello = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
  pannello?.focus({ preventScroll: true });
};
