// src/features/sistema/api/authApi.ts

/**
 * Client verso le risorse esposte da auth-service tramite il gateway su
 * /auth/<risorsa> (Tenant, e in seguito Account e Ruoli — ADR024). Istanzia
 * la fabbrica generica (shared/api) con il basePath di questo backend — vedi
 * features/base/api/systemApi.ts per l'equivalente su system-service.
 */
import { apiFetch } from '@edg/auth';

import { createResourceApi } from '../../../shared/api/createResourceApi';
import type { ApiResponse } from '../../../shared/types/api';
import type { Tenant } from '../types';

export const authApi = createResourceApi('/auth');

/** PATCH /auth/tenants/:id/demo — mette o toglie il segno "tenant demo" (solo root, ADR117 fase 4) */
export const segnaTenantDemo = (id: number, isDemo: boolean) =>
  apiFetch<ApiResponse<Tenant>>(`/auth/tenants/${id}/demo`, { method: 'PATCH', body: JSON.stringify({ isDemo }) });
