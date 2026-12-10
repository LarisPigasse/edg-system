// src/features/vigilo/api/impostazioni.ts — le regole degli avvisi (B8d-2) e degli interventi (passo 8) del tenant
import type { RegoleAvvisi, RegoleInterventi, SchedaInterventi, SchedaRegoleAvvisi } from '../types/impostazioni';
import type { StatoInvii } from '../types/invii';
import { leggi, richiesta } from './client';

export const leggiRegoleAvvisi = () => leggi<SchedaRegoleAvvisi>('/impostazioni/avvisi');
export const cambiaRegoleAvvisi = (modifica: Partial<RegoleAvvisi>) => richiesta<SchedaRegoleAvvisi>('/impostazioni/avvisi', 'PATCH', modifica);
export const ripristinaRegoleAvvisi = () => richiesta<SchedaRegoleAvvisi>('/impostazioni/avvisi', 'DELETE');

/** Costo orario predefinito (solo vigilo.costi) e giorni per riparare un guasto */
export const leggiInterventi = () => leggi<SchedaInterventi>('/impostazioni/interventi');
export const cambiaInterventi = (modifica: Partial<RegoleInterventi>) => richiesta<SchedaInterventi>('/impostazioni/interventi', 'PATCH', modifica);

/** Email automatiche sospese (2026-12-10); `intestazioni`: INTESTAZIONE_SFONDO quando la legge un avviso in un'altra pagina */
export const leggiInvii = (intestazioni?: Readonly<Record<string, string>>) => leggi<StatoInvii>('/impostazioni/invii', intestazioni);
/** La parte dell'amministratore (vigilo.config): sospende o riprende */
export const cambiaInvii = (sospese: boolean) => richiesta<StatoInvii>('/impostazioni/invii', 'PATCH', { sospese });
