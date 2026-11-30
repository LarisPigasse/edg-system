// src/features/sistema/components/tenant/scheda/RiquadroDemo.tsx
//
// Scheda del tenant (ADR117 fase 6) › Demo: solo sui tenant demo, la riga della
// demo di ogni modulo che ne ha una (registro module-data), con Ricrea ed Email
// per root. Quando una demo è pronta, il genitore rilegge gli altri riquadri.
import React from 'react';
import { Riquadro } from '@edg/ui';

import { useModuleOptions } from '../../../hooks/useModuleOptions';
import type { Tenant } from '../../../types';
import { DemoModulo, MODULE_DATI } from '../../module-data';

interface Props {
  tenant: Tenant;
  onFatta: () => void;
}

const RiquadroDemo: React.FC<Props> = ({ tenant, onFatta }) => {
  const { getModuleName } = useModuleOptions();
  const moduli = Object.entries(MODULE_DATI).filter(([, def]) => def.demo);
  if (!tenant.isDemo || moduli.length === 0) return null;
  return (
    <Riquadro titolo='Demo'>
      <div className='space-y-3'>
        {moduli.map(([chiave]) => (
          <div key={chiave} className='space-y-1'>
            {moduli.length > 1 && <p className='text-sm font-medium text-text-primary'>{getModuleName(chiave)}</p>}
            <DemoModulo modulo={chiave} nomeModulo={getModuleName(chiave)} tenant={tenant} onFatta={onFatta} />
          </div>
        ))}
      </div>
    </Riquadro>
  );
};

export default RiquadroDemo;
