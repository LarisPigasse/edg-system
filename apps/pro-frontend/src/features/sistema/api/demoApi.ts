// src/features/sistema/api/demoApi.ts — la demo di un tenant demo (ADR117 fase 4)
//
// Il percorso lo dà il registro dei moduli (components/module-data). Creare la
// demo e riaccendere le email: solo root (il servizio lo controlla).
import { apiFetch } from '@edg/auth';

import { moduleDatiDef } from '../components/module-data/registry';
import type { ApiResponse } from '../../../shared/types/api';
import type { LavoroDemo, StatoDemo } from '../types/demo';

const percorso = (modulo: string, idTenant: number): string => {
  const p = moduleDatiDef(modulo)?.demo;
  if (!p) throw new Error(`Il modulo ${modulo} non ha una demo`);
  return p(idTenant);
};

export async function leggiDemo(modulo: string, idTenant: number): Promise<StatoDemo> {
  return (await apiFetch<ApiResponse<StatoDemo>>(percorso(modulo, idTenant))).data as StatoDemo;
}

/** Parte in sottofondo (202): lo stato si segue con leggiDemo; `conferma` ripete l'id del tenant */
export async function creaDemo(modulo: string, idTenant: number, settore: string): Promise<LavoroDemo> {
  const r = await apiFetch<ApiResponse<LavoroDemo>>(percorso(modulo, idTenant), {
    method: 'POST',
    body: JSON.stringify({ settore, conferma: idTenant }),
  });
  return r.data as LavoroDemo;
}

/** Email degli avvisi riaccese per `ore` ore; 0 = di nuovo solo nell'app */
export async function emailDemo(modulo: string, idTenant: number, ore: number): Promise<{ emailFino: string | null }> {
  const r = await apiFetch<ApiResponse<{ emailFino: string | null }>>(`${percorso(modulo, idTenant)}/email`, {
    method: 'PATCH',
    body: JSON.stringify({ ore }),
  });
  return r.data as { emailFino: string | null };
}
