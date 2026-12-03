// src/features/vigilo/constants/allegati.ts — documenti (B9a)

/** I tipi che il servizio accetta (li riconosce dai primi byte): PDF e immagini */
export const TIPI_ACCETTATI = 'application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif';

/**
 * Riduzione delle foto prima dell'invio: gli stessi predefiniti di
 * vigilo-service (VIGILO_FOTO_LATO_PX, VIGILO_FOTO_QUALITA_PERCENTO), validi
 * finché il primo elenco dei documenti non porta quelli del servizio.
 */
export const FOTO_PREDEFINITA = { latoPx: 2048, qualita: 0.8 } as const;

/** Fino a quanto si riprova a leggere un documento appena aperto (blob) prima di liberare la memoria */
export const VITA_ANTEPRIMA_MS = 65536;
