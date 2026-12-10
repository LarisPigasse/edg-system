// src/features/sistema/components/module-data/registry.ts
//
// Moduli che espongono il contratto "dati del tenant" (fase 3, ADR117): un
// riepilogo e l'eliminazione ("tutto" o "solo i dati"). Un modulo nuovo con
// dati = una riga qui, con il percorso delle sue rotte di piattaforma.
// Chi manda email o messaggi da solo dichiara anche `invii` (2026-12-10): EDG
// Pro mostra se sono sospesi e root li sospende o li riprende.

export interface ModuleDatiDef {
  /** Percorso del riepilogo e dell'eliminazione per un tenant */
  percorso: (idTenant: number) => string;
  /** Percorso della demo per un tenant demo (fase 4); assente = il modulo non ha demo */
  demo?: (idTenant: number) => string;
  /** Percorso degli invii automatici (GET stato, PATCH { sospese }); assente = il modulo non invia niente da solo */
  invii?: (idTenant: number) => string;
}

export const MODULE_DATI: Record<string, ModuleDatiDef> = {
  vigilo: {
    percorso: idTenant => `/api/vigilo/piattaforma/tenant/${idTenant}/dati`,
    demo: idTenant => `/api/vigilo/piattaforma/tenant/${idTenant}/demo`,
    invii: idTenant => `/api/vigilo/piattaforma/tenant/${idTenant}/invii`,
  },
};

export const moduleDatiDef = (key: string | undefined): ModuleDatiDef | null => (key ? (MODULE_DATI[key] ?? null) : null);
