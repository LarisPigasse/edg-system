// src/core/guida — la guida di app-frontend: piattaforma e moduli (ADR135)
export { GUIDA_PATH, GRUPPO_PIATTAFORMA, NOME_PIATTAFORMA } from './constants';
export type { CapitoloGuida, CaricaGuida, FonteGuida } from './types';
export { GuidaProvider } from './components/GuidaProvider';
export { GuidaContestuale } from './components/GuidaContestuale';
export { usePannelloGuida } from './hooks/useGuida';
export { useVociMenuGuida } from './hooks/useVociMenuGuida';

/** I capitoli della piattaforma, caricati solo quando servono */
export const caricaGuidaPiattaforma = () => import('./piattaforma').then(m => m.capitoli);
