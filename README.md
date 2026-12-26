# Pupra Açaí

Landing page da açaiteria Pupra. Quem visita conhece os favoritos da casa, monta o próprio copo camada por camada e faz o pedido pelo WhatsApp, com a mensagem já escrita.

![Página inicial, com o copo montado e as camadas identificadas](docs/inicio.jpg)

> [!IMPORTANT]
> O site ainda usa dados de amostra. Veja [Antes de publicar](#antes-de-publicar).

## O que o site faz

- **Favoritos:** carrossel com os copos prontos da casa. Cada um tem preço e botão de pedido próprio.
- **Montador (`/monte`):** a pessoa escolhe tamanho, base, recheio e complementos. O copo se monta na tela e o preço acompanha.
- **Pedido pelo WhatsApp:** a escolha vira uma mensagem pronta, com itens e total. Não há carrinho, pagamento nem cadastro no site.
- **Aberto ou fechado:** a situação da loja é calculada na hora, pelo horário de Brasília.
- **Celular e acessibilidade:** composição própria para telas de até 900 px, navegação por teclado e respeito à opção "reduzir movimento" do sistema.

![Montador, com um copo de 500 ml e as opções ao lado](docs/montador.jpg)

## Tecnologias

| Ferramenta                                                                   | Uso                                       |
| ---------------------------------------------------------------------------- | ----------------------------------------- |
| [Next.js 16](https://nextjs.org) (App Router)                                | Páginas geradas de forma estática         |
| [React 19](https://react.dev) e [TypeScript](https://www.typescriptlang.org) | Interface                                 |
| [Tailwind CSS 4](https://tailwindcss.com)                                    | Estilos e cores, em `src/app/globals.css` |
| [Motion](https://motion.dev)                                                 | Animações                                 |

O site não usa banco de dados nem API própria.

## Estrutura

```text
src/
  app/                rotas do Next.js
    page.tsx          página inicial, com a ordem das seções
    monte/            página do montador
    layout.tsx        fontes, título e dados de compartilhamento
    globals.css       cores, tamanhos de texto e animações em CSS
  components/
    layout/           topo e rodapé
    secoes/           uma seção da página inicial por arquivo
    montador/         montador e o copo animado
    ui/               peças menores, usadas em várias seções
  lib/
    dados.ts          conteúdo: contatos, preços, cardápio e textos
    copo.ts           regras do copo: camadas, medidas e preço
    loja.ts           links do WhatsApp e do mapa, horários
    reduz.ts          leitura da opção "reduzir movimento"
public/img/
  3d/                 ícones 3D
  copo/               camadas do copo animado
  favoritos/          copos prontos da casa
  fotos/              fotos das seções
  icones/             ícones dos ingredientes
  pecas/              frutas e crocantes soltos, que caem no copo
scripts/              recorte e tratamento das imagens
docs/                 imagens deste README
```

A página inicial segue esta ordem:

| Seção                    | Componente   |
| ------------------------ | ------------ |
| Abertura                 | `Abertura`   |
| Os favoritos da casa     | `Favoritos`  |
| Banner do montador       | `Convite`    |
| O que tem na Pupra       | `Cardapio`   |
| Tamanhos                 | `Tamanhos`   |
| Do pé ao copo            | `Caminho`    |
| A casa                   | `Casa`       |
| Três jeitos de tomar     | `Pedir`      |
| Avaliações               | `Avaliacoes` |
| Dúvidas                  | `Duvidas`    |
| Demonstração do montador | `Monte`      |
| Rodapé                   | `Rodape`     |
