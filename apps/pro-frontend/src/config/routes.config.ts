// src/config/routes.config.ts

/**
 * MAPPA DELLE ROTTE
 *
 * Unica fonte di verità dei path: nessun path scritto a mano nei componenti.
 */
export const ROUTES = {
  HOME: '/',

  // Moduli applicativi — si aggiungono qui man mano che vengono attivati
  // (es. VIGILO: '/vigilo', LOGISTICA: '/logistica')

  // BASE: gestione delle tabelle di system-service (operatori, reparti, anagrafiche)
  BASE_ANAGRAFICHE: '/base/anagrafiche',
  BASE_OPERATORI: '/base/operatori',
  BASE_TABELLE: '/base/tabelle',

  // SISTEMA: gestione di account, permessi e tenant (ADR024) — solo root
  SISTEMA_TENANT: '/sistema/tenant',
  SISTEMA_TENANT_SCHEDA: '/sistema/tenant/:id', // scheda del tenant (ADR117 fase 6): usare schedaTenant(id)
  SISTEMA_MODULI: '/sistema/moduli', // catalogo moduli, solo root (ADR048)
  SISTEMA_MODULO_SITUAZIONE: '/sistema/moduli/:key/situazione', // chi usa il modulo e come: usare situazioneModulo(key)
  SISTEMA_LIBRERIE: '/sistema/librerie', // librerie dei moduli in sola lettura (ADR117 fase 7): la prima
  SISTEMA_LIBRERIA: '/sistema/librerie/:modulo', // la libreria di un modulo: usare libreriaModulo(chiave)
  SISTEMA_ACCOUNT: '/sistema/account',
  SISTEMA_SESSIONI: '/sistema/sessioni',
  SISTEMA_ASSISTENZE: '/sistema/assistenze', // accesso assistito (ADR085)
  SISTEMA_RUOLI: '/sistema/ruoli',
  SISTEMA_LOGS: '/sistema/logs',
  SISTEMA_LOGS_ARCHIVIO: '/sistema/logs/archivio', // archivio dei log (ADR137), solo root
  SISTEMA_INFO: '/sistema/info',

  // Strumenti di sviluppo del design system (nascosti in produzione)
  DESIGN_TEMA: '/design/tema',
  DESIGN_COMPONENTI: '/design/componenti',
  DESIGN_ICONE: '/design/icone',

  // Auth
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  CHANGE_PASSWORD: '/change-password',
  SESSION_ENDED: '/sessione-terminata',

  // User menu
  SETTINGS: '/settings',
  PROFILE: '/profile',
  NOT_FOUND: '/404',

  // Footer
  TERMS: '/terms',
  SUPPORT: '/support',
} as const;

/** L'indirizzo della scheda di un tenant */
export const schedaTenant = (id: number): string => ROUTES.SISTEMA_TENANT_SCHEDA.replace(':id', String(id));
export const situazioneModulo = (key: string): string => ROUTES.SISTEMA_MODULO_SITUAZIONE.replace(':key', encodeURIComponent(key));

/** L'indirizzo della libreria di un modulo (es. 'vigilo') */
export const libreriaModulo = (modulo: string): string => ROUTES.SISTEMA_LIBRERIA.replace(':modulo', encodeURIComponent(modulo));

export type RouteKeys = keyof typeof ROUTES;
export type RouteValues = (typeof ROUTES)[RouteKeys];
