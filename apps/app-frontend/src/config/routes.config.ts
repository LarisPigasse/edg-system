// src/config/routes.config.ts
import { ACCESSI_ASSISTENZA_PATH } from '../core/assistenza/constants';
import { ATTIVITA_PATH } from '../core/attivita/constants';
import { GUIDA_PATH } from '../core/guida/constants';
import { PERSONE_PATH } from '../core/persone/constants';
import { NOTIFICATIONS_PATH } from '../core/notifications/constants';

/**
 * MAPPA DELLE ROTTE
 *
 * Unica fonte di verità dei path: nessun path scritto a mano nei componenti.
 */
export const ROUTES = {
  HOME: '/',

  // Moduli applicativi: il loro percorso base sta nel manifest
  // (features/<chiave>/module.ts, basePath), raccolti in modules.config.ts

  // Auth
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  CHANGE_PASSWORD: '/change-password',
  SESSION_ENDED: '/sessione-terminata',

  // Accesso assistito (ADR085): stessi path di ASSISTENZA_PATHS in @edg/auth
  ASSISTENZA: '/assistenza',
  ASSISTENZA_TERMINATA: '/assistenza/terminata',

  // User menu
  SETTINGS: '/settings',
  PROFILE: '/profile',
  NOT_FOUND: '/404',

  // Avvisi di tutti i moduli (B8d-1 bis): il percorso lo decide core/notifications
  NOTIFICATIONS: NOTIFICATIONS_PATH,

  // Accessi dell'assistenza EDG (AA5): menu utente, solo l'amministratore del cliente
  ACCESSI_ASSISTENZA: ACCESSI_ASSISTENZA_PATH,

  // Attività del proprio spazio (ADR133): menu utente, solo l'amministratore del cliente
  ATTIVITA: ATTIVITA_PATH,

  // Persone e accessi (ADR136): menu utente, solo l'amministratore del cliente
  PERSONE: PERSONE_PATH,

  // Guida della piattaforma e dei moduli (ADR135): menu utente e "?" dell'header
  GUIDA: GUIDA_PATH,

  // Footer
  TERMS: '/terms',
  SUPPORT: '/support',
} as const;

export type RouteKeys = keyof typeof ROUTES;
export type RouteValues = (typeof ROUTES)[RouteKeys];
