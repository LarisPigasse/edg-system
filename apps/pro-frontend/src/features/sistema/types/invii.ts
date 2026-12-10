// src/features/sistema/types/invii.ts — invii automatici di un modulo in un tenant (2026-12-10)
// Il contratto dei moduli che inviano da soli (per Vigilo: domini/invii di vigilo-service).

export interface Sospensione {
  /** ISO */
  il: string;
  da: number | null;
  email: string | null;
}

export interface StatoInvii {
  /** Partono (né sospesi né tenant demo con le email spente) */
  attive: boolean;
  /** Sospesi dall'amministratore del cliente */
  cliente: Sospensione | null;
  /** Sospesi da EDG (root): il cliente non può riprenderli */
  edg: Sospensione | null;
}
