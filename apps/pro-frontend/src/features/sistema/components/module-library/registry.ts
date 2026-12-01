// src/features/sistema/components/module-library/registry.ts
//
// Registro delle librerie dei moduli (ADR117 fase 7): chiave del catalogo →
// pagina della libreria in sola lettura, aperta da SISTEMA › Librerie (root e
// admin EDG con 'sistema.tenant'). Un modulo nuovo con una libreria comune a
// tutti i tenant = una voce qui, senza toccare menu e pagina: con una sola
// libreria la voce di menu porta dritta a lei, con più librerie la pagina
// mostra la scelta. Il contenuto si carica solo quando serve (lazy), così il
// registro si può leggere anche dal menu senza appesantirlo.
import React, { lazy } from 'react';

/** Ciò che la pagina passa al contenuto: il titolo "Librerie › Modulo" e la scelta della libreria */
export interface ContenutoLibreriaProps {
  titolo: React.ReactNode;
  /** In testa, a destra: la scelta della libreria quando ce n'è più di una */
  scelta?: React.ReactNode;
}

export interface ModuleLibraryDef {
  /** Chiave del modulo nel catalogo (es. 'vigilo') */
  modulo: string;
  nome: string;
  /** Una riga: che cosa contiene la libreria */
  descrizione: string;
  Contenuto: React.LazyExoticComponent<React.ComponentType<ContenutoLibreriaProps>>;
}

export const MODULE_LIBRERIE: ModuleLibraryDef[] = [
  {
    modulo: 'vigilo',
    nome: 'Vigilo',
    descrizione: 'Settori, categorie e controlli che EDG propone ai clienti nella procedura di avvio.',
    Contenuto: lazy(() => import('./vigilo/LibreriaVigilo')),
  },
];

/** La libreria di un modulo; senza chiave la prima */
export const libreriaDi = (modulo?: string): ModuleLibraryDef | undefined =>
  modulo ? MODULE_LIBRERIE.find(l => l.modulo === modulo) : MODULE_LIBRERIE[0];
