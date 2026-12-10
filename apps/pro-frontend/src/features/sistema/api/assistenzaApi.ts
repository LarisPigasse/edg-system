// src/features/sistema/api/assistenzaApi.ts
//
// Accesso assistito (ADR085) su auth-service: /auth/assistenza.
import { apiFetch } from '@edg/auth';

import { authApi } from './authApi';
import type { ApiResponse } from '../../../shared/types/api';
import type {
  AccountAssistibile,
  AperturaAssistenza,
  AperturaAssistenzaInput,
  Assistenza,
  FiltriAssistenze,
  FiltroElencoAssistenze,
} from '../types/assistenza';

const RESOURCE = 'assistenza';

export const assistenzaApi = {
  /** Apre la sessione e restituisce il codice monouso per app-frontend */
  apri(input: AperturaAssistenzaInput) {
    return authApi.createResource<AperturaAssistenza, AperturaAssistenzaInput>(RESOURCE, input);
  },

  /** Account attivi del tenant, da scegliere per l'Assistenza (AA4) */
  account(tenantId: number) {
    return authApi.listResource<AccountAssistibile>(`${RESOURCE}/account`, { extra: { tenantId } });
  },

  /** Sessioni aperte, oppure le ultime `limit` (64) di ogni stato; i filtri restringono per tenant, operatore e periodo */
  elenco(aperte: boolean, filtro: FiltroElencoAssistenze = {}) {
    return authApi.listResource<Assistenza>(RESOURCE, {
      extra: {
        aperte: String(aperte),
        tenantId: filtro.tenantId,
        operatoreId: filtro.operatoreId,
        giorni: filtro.giorni,
        limit: filtro.limit,
      },
    });
  },

  /** Le scelte dei filtri: tenant e operatori che compaiono negli accessi */
  filtri() {
    return apiFetch<ApiResponse<FiltriAssistenze>>(`/auth/${RESOURCE}/filtri`).then(r => r.data ?? { tenant: [], operatori: [] });
  },

  /** Chiude una sessione aperta (da EDG) */
  chiudi(id: number) {
    return authApi.removeResource(RESOURCE, id);
  },
};
