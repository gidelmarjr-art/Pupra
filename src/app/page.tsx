import { Abertura } from '@/components/secoes/Abertura';
import { Avaliacoes } from '@/components/secoes/Avaliacoes';
import { Caminho } from '@/components/secoes/Caminho';
import { Cardapio } from '@/components/secoes/Cardapio';
import { Casa } from '@/components/secoes/Casa';
import { Convite } from '@/components/secoes/Convite';
import { Duvidas } from '@/components/secoes/Duvidas';
import { Favoritos } from '@/components/secoes/Favoritos';
import { Monte } from '@/components/secoes/Monte';
import { Pedir } from '@/components/secoes/Pedir';
import { Rodape } from '@/components/layout/Rodape';
import { Tamanhos } from '@/components/secoes/Tamanhos';
import { Topo } from '@/components/layout/Topo';

export default function Inicio() {
  return (
    <>
      <Topo />
      <main id="conteudo" className="relative z-10 bg-white">
        <Abertura />
        <Favoritos />
        <Convite />
        <Cardapio />
        <Tamanhos />
        <Caminho />
        <Casa />
        <Pedir />
        <Avaliacoes />
        <Duvidas />
        <Monte />
      </main>
      <Rodape />
    </>
  );
}
