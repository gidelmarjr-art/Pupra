import type { Metadata } from 'next';
import { Montador } from '@/components/Montador';
import { Topo } from '@/components/Topo';

export const metadata: Metadata = {
  title: 'Monte o seu açaí',
  description: 'Escolha o tamanho, a base, o recheio e os complementos, veja o copo se montar e peça pelo WhatsApp.',
};

export default function PaginaMonte() {
  return <><Topo montador /><Montador /></>;
}
