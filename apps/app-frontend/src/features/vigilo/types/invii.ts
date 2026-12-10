// src/features/vigilo/types/invii.ts — email automatiche sospese (GET/PATCH /api/vigilo/impostazioni/invii)
// Stessa forma di StatoInvii in vigilo-service (domini/invii/invii.ts).

/** Una sospensione: quando e da chi */
export interface Sospensione {
  /** ISO */
  il: string;
  da: number | null;
  email: string | null;
}

export interface StatoInvii {
  /** Le email partono (né sospese né tenant demo con le email spente) */
  attive: boolean;
  /** Sospese dall'amministratore del tenant */
  cliente: Sospensione | null;
  /** Sospese da EDG: le toglie solo EDG */
  edg: Sospensione | null;
}
