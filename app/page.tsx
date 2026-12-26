import { Abertura } from '@/components/Abertura';
import { Avaliacoes } from '@/components/Avaliacoes';
import { Batido } from '@/components/Batido';
import { Casa } from '@/components/Casa';
import { Duvidas } from '@/components/Duvidas';
import { Favoritos } from '@/components/Favoritos';
import { Monte } from '@/components/Monte';
import { Rodape } from '@/components/Rodape';
import { Tamanhos } from '@/components/Tamanhos';
import { Topo } from '@/components/Topo';

export default function Inicio() {
  return (
    <>
      <Topo />
      <main id="conteudo">
        <Abertura />
        <Batido />
        <Favoritos />
        <Tamanhos />
        <Monte />
        <Casa />
        <Avaliacoes />
        <Duvidas />
      </main>
      <Rodape />
    </>
  );
}
