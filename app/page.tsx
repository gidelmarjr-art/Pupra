import { Abertura } from '@/components/Abertura';
import { Avaliacoes } from '@/components/Avaliacoes';
import { Caminho } from '@/components/Caminho';
import { Casa } from '@/components/Casa';
import { Convite } from '@/components/Convite';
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
        <Favoritos />
        <Convite />
        <Tamanhos />
        <Caminho />
        <Casa />
        <Avaliacoes />
        <Duvidas />
        <Monte />
      </main>
      <Rodape />
    </>
  );
}
