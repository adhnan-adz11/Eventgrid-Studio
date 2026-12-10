import React from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export const Toast = () => {
  const { toastMessage } = useBlueprint();

  if (!toastMessage) return null;

  const isSuccess = toastMessage.type === 'success';
  const isWarn = toastMessage.type === 'warning';

  return (
    <div className={`toast-notification ${toastMessage.type || 'info'}`}>
      {isSuccess && <CheckCircle2 size={15} color="var(--accent-emerald)" />}
      {isWarn && <AlertCircle size={15} color="var(--accent-stage)" />}
      {!isSuccess && !isWarn && <Info size={15} color="var(--accent-primary)" />}
      <span>{toastMessage.msg}</span>
    </div>
  );
};
