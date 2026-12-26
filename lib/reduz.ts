import { useSyncExternalStore } from 'react';

const CONSULTA = '(prefers-reduced-motion: reduce)';
const ouvir = (avisar: () => void) => {
  const mq = matchMedia(CONSULTA);
  mq.addEventListener('change', avisar);
  return () => mq.removeEventListener('change', avisar);
};
/** "Reduzir movimento" do sistema. No servidor é sempre falso, para a página gerada bater com a do navegador. */
export const useReduz = () => useSyncExternalStore(ouvir, () => matchMedia(CONSULTA).matches, () => false);
