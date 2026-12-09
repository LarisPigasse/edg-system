// src/components/RequisitiPassword.tsx
//
// I requisiti della password, spuntati mentre si scrive: gli stessi di
// PasswordUtils.validate() in auth-service. Usato da "Cambia password" e da
// chi sceglie la password di un'altra persona (le persone del cliente, ADR136).
import React from 'react';

import { getPasswordRequirementsFeedback, validatePassword } from '../utils/passwordValidation';

export const RequisitiPassword: React.FC<{ password: string; className?: string }> = ({ password, className = '' }) => {
  const requisiti = getPasswordRequirementsFeedback(validatePassword(password));
  return (
    <div className={`p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 ${className}`}>
      <p className='text-xs font-semibold text-blue-900 dark:text-blue-300 mb-2'>Requisiti password:</p>
      <ul className='space-y-1'>
        {requisiti.map(req => (
          <li key={req.label} className='flex items-center text-xs'>
            <span className={`w-4 h-4 rounded-full mr-2 flex items-center justify-center text-white text-xs ${req.met ? 'bg-green-500' : 'bg-gray-300'}`}>
              {req.met ? '✓' : '○'}
            </span>
            <span className={req.met ? 'text-green-700 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}>{req.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
