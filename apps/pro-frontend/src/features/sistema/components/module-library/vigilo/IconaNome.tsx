// src/features/sistema/components/module-library/vigilo/IconaNome.tsx
//
// L'icona di un settore o di una categoria, salvata per nome (registro icone
// di @edg/ui): un nome sconosciuto mostra l'icona di riserva invece di niente.
import React from 'react';
import { ICONS, LayoutGrid, type LucideIcon } from '@edg/ui';

interface Props {
  nome: string | null | undefined;
  riserva?: LucideIcon;
  className?: string;
}

export const IconaNome: React.FC<Props> = ({ nome, riserva = LayoutGrid, className }) => {
  const Icona = (nome && ICONS[nome]) || riserva;
  return <Icona className={className} aria-hidden />;
};
