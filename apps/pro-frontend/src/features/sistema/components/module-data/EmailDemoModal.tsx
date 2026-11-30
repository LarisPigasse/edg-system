// src/features/sistema/components/module-data/EmailDemoModal.tsx
//
// Email degli avvisi di un tenant demo (ADR117 fase 4, solo root): di solito
// restano nell'app; qui si riaccendono per qualche ora (es. per mostrare
// un'email a un cliente), poi si spengono da sole. "Rispegni ora" le riporta
// subito nell'app.
import React, { useEffect, useState } from 'react';
import { Alert, Button, Modal, Select, useToast } from '@edg/ui';

import { emailDemo } from '../../api/demoApi';
import { ORE_EMAIL_DEMO } from '../../constants/demo';

interface EmailDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  modulo: string;
  tenant: { id: number; name: string };
  /** Riaccese fino a (ISO); null = solo nell'app */
  emailFino: string | null;
  oreMassime: number;
  onCambiate: () => void;
}

const ora = (iso: string) => new Date(iso).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

const EmailDemoModal: React.FC<EmailDemoModalProps> = ({ isOpen, onClose, modulo, tenant, emailFino, oreMassime, onCambiate }) => {
  const toast = useToast();
  const scelte = ORE_EMAIL_DEMO.filter(o => o <= oreMassime);
  const [ore, setOre] = useState(String(scelte.includes(2) ? 2 : scelte[0]));
  const [invio, setInvio] = useState(false);

  useEffect(() => {
    if (isOpen) setOre(String(scelte.includes(2) ? 2 : scelte[0]));
    // solo all'apertura
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const cambia = async (n: number) => {
    setInvio(true);
    try {
      const r = await emailDemo(modulo, tenant.id, n);
      toast?.({ title: r.emailFino ? `Email riaccese fino al ${ora(r.emailFino)}` : 'Email di nuovo solo nell’app' });
      onCambiate();
      onClose();
    } catch (err) {
      toast?.danger({ title: 'Email non cambiate', description: err instanceof Error ? err.message : String(err) });
    } finally {
      setInvio(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={invio ? () => undefined : onClose}
      title='Email degli avvisi della demo'
      description={tenant.name}
      size='sm'
      footer={
        <div className='flex justify-end gap-3'>
          {emailFino && (
            <Button variant='outline' onClick={() => void cambia(0)} disabled={invio}>
              Rispegni ora
            </Button>
          )}
          <Button variant='outline' onClick={onClose} disabled={invio}>
            Annulla
          </Button>
          <Button onClick={() => void cambia(Number(ore))} disabled={invio} isLoading={invio}>
            {emailFino ? 'Cambia' : 'Riaccendi'}
          </Button>
        </div>
      }
    >
      <div className='space-y-4'>
        <Alert variant='info'>
          {emailFino
            ? `Adesso le email partono, fino al ${ora(emailFino)}. Poi tornano solo nell’app.`
            : 'Gli account della demo non sono persone vere: gli avvisi restano nell’app. Riaccendile solo per mostrare un’email.'}
        </Alert>
        <Select
          label={emailFino ? 'Da adesso, per' : 'Riaccendi per'}
          options={scelte.map(o => ({ value: String(o), label: `${o} ${o === 1 ? 'ora' : 'ore'}` }))}
          value={ore}
          onValueChange={setOre}
        />
      </div>
    </Modal>
  );
};

export default EmailDemoModal;
