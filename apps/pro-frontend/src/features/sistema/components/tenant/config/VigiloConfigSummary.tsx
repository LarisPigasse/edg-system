// src/features/sistema/components/tenant/config/VigiloConfigSummary.tsx
//
// Impostazioni di Vigilo in una riga, sotto l'attivazione (ADR087):
// "Prepara EDG · Renato Casalena · Base aziendale, Autotrasporto merci".
// Su un tenant demo i settori sono quelli della demo creata (ADR117 fase 5),
// non quelli suggeriti all'attivazione: la demo si ricrea in un altro settore.
import React from 'react';

import { useOperatoriEdg } from '../../../../base/api/useOperatoriEdg';
import { useDemoCreata } from '../../../hooks/useDemo';
import { leggiVigiloConfig, useModelliLibreria } from './vigiloConfig';
import type { ModuleConfig, ModuleConfigTenant } from './types';

const VigiloConfigSummary: React.FC<{ value: ModuleConfig; tenant?: ModuleConfigTenant | null }> = ({ value, tenant }) => {
  const c = leggiVigiloConfig(value);
  const { operatoreName } = useOperatoriEdg();
  const modelli = useModelliLibreria();
  const demo = useDemoCreata('vigilo', tenant?.id ?? null, !!tenant?.isDemo);
  const chiavi = demo ? ['base', demo.settore] : c.modelli;
  const nomi = chiavi.map(k => modelli.find(m => m.chiave === k)?.nome ?? (k === demo?.settore ? demo.nome : k));
  const parti = [
    c.preparazione === 'edg' ? 'Prepara EDG' : 'Prepara il cliente',
    c.preparazione === 'edg' ? (operatoreName(c.idOperatore) ?? 'operatore da scegliere') : null,
    nomi.length > 0 ? nomi.join(', ') + (demo ? ' (dalla demo)' : '') : 'nessun settore suggerito',
  ].filter(Boolean);
  return <>{parti.join(' · ')}</>;
};

export default VigiloConfigSummary;
