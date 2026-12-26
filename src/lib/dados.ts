/* Tudo o que muda no dia a dia da Pupra fica neste arquivo:
   contatos, horários, preços, tamanhos, complementos, favoritos, avaliações e dúvidas. */

export const contato = {
  // Só números, com DDI e DDD. Ex.: '5511999998888'.
  // Vazio: o WhatsApp abre com a mensagem pronta e a pessoa escolhe o contato.
  whatsapp: '',
  telefone: '(00) 00000-0000',
  instagram: 'pupra.acai',
  endereco: ['Rua do Açaí, 100', 'Centro, sua cidade'],
} as const;

/** 0 = domingo. Horas em decimal (22.5 = 22h30). null = fechado. */
export type Faixa = readonly [abre: number, fecha: number] | null;
export const horarios: Record<number, Faixa> = {
  0: [13, 23], 1: [11, 23], 2: [11, 23], 3: [11, 23], 4: [11, 23], 5: [11, 24], 6: [11, 24],
};

export const tamanhos = {
  300: { rotulo: '300', unidade: 'ml', preco: 16, inclusos: 2, limite: 3, escala: 0.76, frase: 'Para matar a vontade' },
  500: { rotulo: '500', unidade: 'ml', preco: 22, inclusos: 3, limite: 4, escala: 0.85, frase: 'O tamanho da casa' },
  700: { rotulo: '700', unidade: 'ml', preco: 28, inclusos: 4, limite: 5, escala: 0.93, frase: 'Dá para dividir, se quiser' },
  1000: { rotulo: '1', unidade: 'litro', preco: 36, inclusos: 5, limite: 6, escala: 1, frase: 'Para a mesa inteira' },
} as const;
export type TamanhoId = keyof typeof tamanhos;
export const tamanhoIds = [300, 500, 700, 1000] as const satisfies readonly TamanhoId[];

/** Cada complemento além dos inclusos no tamanho. */
export const precoExtra = 3;

/* Fotos de cada base: copo/copo-<id>.webp, copo/monte-<id>.webp e copo/jorro-<id>.webp. `cor` pinta a superfície enquanto o copo enche. */
export const bases = {
  tradicional: { nome: 'Tradicional', frase: 'Açaí com guaraná', preco: 0, cor: '#4a1029' },
  banana: { nome: 'Com banana', frase: 'Batido com a fruta', preco: 0, cor: '#a8718f' },
  morango: { nome: 'Com morango', frase: 'Batido com a fruta', preco: 0, cor: '#b0214f' },
  zero: { nome: 'Zero açúcar', frase: 'Só a polpa', preco: 3, cor: '#2b1019' },
  cupuacu: { nome: 'Cupuaçu', frase: 'Creme da fruta', preco: 4, cor: '#efe2c4' },
} as const;
export type BaseId = keyof typeof bases;
export const baseIds = Object.keys(bases) as BaseId[];

/* Creme mesclado na parede do copo: copo/veio-<id>.webp e icones/<icone>.webp. */
export const recheios = {
  ninho: { nome: 'Creme de ninho', icone: 'leite-em-po', preco: 4 },
  avela: { nome: 'Creme de avelã', icone: 'avela', preco: 4 },
  morango: { nome: 'Geleia de morango', icone: 'morango-meio', preco: 3 },
} as const;
export type RecheioId = keyof typeof recheios;
export const recheioIds = Object.keys(recheios) as RecheioId[];
export const maximoRecheios = 2;

export type Grupo = 'fruta' | 'crocante' | 'calda';
export const grupos: readonly { id: Grupo; nome: string; limite: number }[] = [
  { id: 'fruta', nome: 'Frutas', limite: 3 },
  { id: 'crocante', nome: 'Crocantes', limite: 3 },
  { id: 'calda', nome: 'Caldas', limite: 1 },
];

export interface Complemento {
  nome: string;
  grupo: Grupo;
  /** Como as peças caem no copo. Sem isto é calda: escorre por cima de tudo (copo/fio-<id>.webp). */
  solta?: {
    /** quantas peças */
    n: number;
    /** largura de cada uma, em larguras de copo */
    w: number;
    /** quanto a peça afunda no que está embaixo, em alturas dela */
    afunda: number;
    /** até quantos graus ela tomba */
    giro: number;
    /** altura / largura de pecas/<id>-1.webp, -2, -3... */
    razoes: readonly number[];
    /** quais dessas fotos servem para o meio do copo, com o corte virado para a parede; sem isto, todas */
    dentro?: readonly number[];
  };
}
/* Fotos: pecas/<id>-<n>.webp são as peças que caem no copo; icones/<id>.webp é o ícone. */
export const complementos = {
  banana: { nome: 'Banana', grupo: 'fruta', solta: { n: 4, w: 0.23, afunda: 0.24, giro: 26, razoes: [1, 1.039, 1.151], dentro: [1, 1, 3] } },
  manga: { nome: 'Manga', grupo: 'fruta', solta: { n: 6, w: 0.17, afunda: 0.26, giro: 32, razoes: [1.033, 0.941, 0.977, 1.07] } },
  kiwi: { nome: 'Kiwi', grupo: 'fruta', solta: { n: 4, w: 0.24, afunda: 0.24, giro: 24, razoes: [1.015, 1.232, 1.285, 0.794], dentro: [1, 1, 2] } },
  uva: { nome: 'Uva verde', grupo: 'fruta', solta: { n: 6, w: 0.165, afunda: 0.26, giro: 40, razoes: [0.963, 1.102, 1.026, 0.986] } },
  morango: { nome: 'Morango', grupo: 'fruta', solta: { n: 4, w: 0.24, afunda: 0.24, giro: 34, razoes: [1.186, 1.132, 1.322, 0.975], dentro: [4, 4, 3] } },
  mirtilo: { nome: 'Mirtilo', grupo: 'fruta', solta: { n: 9, w: 0.115, afunda: 0.28, giro: 60, razoes: [0.985, 1.037, 0.749, 0.995] } },
  castanha: { nome: 'Castanha', grupo: 'crocante', solta: { n: 7, w: 0.15, afunda: 0.26, giro: 50, razoes: [0.765, 1.433, 0.724, 0.842] } },
  granola: { nome: 'Granola', grupo: 'crocante', solta: { n: 10, w: 0.125, afunda: 0.3, giro: 80, razoes: [0.923, 1.037, 1.009, 1.052] } },
  pacoca: { nome: 'Paçoca', grupo: 'crocante', solta: { n: 7, w: 0.14, afunda: 0.28, giro: 40, razoes: [0.926, 0.95, 0.955, 0.983] } },
  granulado: { nome: 'Granulado', grupo: 'crocante', solta: { n: 5, w: 0.25, afunda: 0.34, giro: 10, razoes: [0.39, 0.483, 0.397] } },
  coco: { nome: 'Coco ralado', grupo: 'crocante', solta: { n: 5, w: 0.25, afunda: 0.34, giro: 10, razoes: [0.516, 0.612, 0.47] } },
  'leite-em-po': { nome: 'Leite em pó', grupo: 'crocante', solta: { n: 5, w: 0.25, afunda: 0.34, giro: 8, razoes: [0.413, 0.514, 0.419] } },
  'leite-condensado': { nome: 'Leite condensado', grupo: 'calda' },
  avela: { nome: 'Creme de avelã', grupo: 'calda' },
  'calda-morango': { nome: 'Calda de morango', grupo: 'calda' },
} as const satisfies Record<string, Complemento>;
export type ComplementoId = keyof typeof complementos;
export const complementoIds = Object.keys(complementos) as ComplementoId[];
export const complemento = (id: ComplementoId): Complemento => complementos[id];

export interface Favorito {
  id: string;
  nome: string;
  frase: string;
  /** copo de 500 ml */
  preco: number;
  /** altura / largura da foto favoritos/<id>.webp */
  razao: number;
  /** ícones que saltam do copo quando ele está no centro */
  icones: readonly [string, string, string, string];
}
export const favoritos: readonly Favorito[] = [
  { id: 'raiz', nome: 'Raiz', frase: 'Banana, granola e um fio de mel. Do jeito que começou.', preco: 22, razao: 1.8368, icones: ['banana', 'granola', 'acai', 'banana'] },
  { id: 'ninho', nome: 'Ninho', frase: 'Morango, leite em pó e creme de ninho até o fundo do copo.', preco: 26, razao: 1.8091, icones: ['morango', 'leite-em-po', 'leite-condensado', 'morango-meio'] },
  { id: 'tropico', nome: 'Trópico', frase: 'Manga, kiwi e coco ralado. Verão o ano inteiro.', preco: 24, razao: 1.8087, icones: ['manga', 'kiwi', 'coco-fruta', 'manga'] },
  { id: 'pecado', nome: 'Pecado', frase: 'Creme de avelã escorrendo, morango e granulado.', preco: 28, razao: 1.8514, icones: ['avela', 'morango', 'granulado', 'canudo'] },
  { id: 'arraia', nome: 'Arraiá', frase: 'Paçoca, castanha e banana, com fio de caramelo.', preco: 26, razao: 1.7207, icones: ['pacoca', 'castanha', 'banana', 'pacoca'] },
  { id: 'geleira', nome: 'Geleira', frase: 'Mirtilo, coco ralado e leite em pó por cima.', preco: 26, razao: 1.7484, icones: ['mirtilo', 'coco', 'leite-em-po', 'mirtilo'] },
];

/* História fictícia, só para ocupar o espaço: confirme cada frase com a loja antes de publicar. Fotos: fotos/<foto>.webp. */
export const caminho: readonly { nome: string; texto: string; foto: string; alt: string }[] = [
  { nome: 'Colheita', texto: 'O açaí vem de famílias ribeirinhas do Pará. O cacho é cortado de manhã cedo, no dia em que fica maduro.', foto: 'colheita', alt: 'Palmeiras de açaí carregadas de cachos, com neblina entre os troncos' },
  { nome: 'Polpa', texto: 'A fruta é batida com pouca água e congelada no mesmo dia. É por isso que o nosso sai grosso.', foto: 'polpa', alt: 'Polpa grossa de açaí caindo da despolpadeira em uma bacia de aço' },
  { nome: 'Frutas', texto: 'Morango, banana, manga e kiwi chegam toda manhã e são cortados aqui, antes de a loja abrir.', foto: 'frutas-corte', alt: 'Morango, banana, kiwi, manga e mirtilo cortados sobre uma tábua branca' },
  { nome: 'Entrega', texto: 'O copo sai fechado, em bolsa térmica. A gente só bate o seu quando o entregador já está na porta.', foto: 'entrega', alt: 'Dois copos de açaí com tampa ao lado de uma bolsa térmica aberta' },
];

/* Também de amostra: confirme área de entrega, retirada e pagamento com a loja. Fotos: fotos/<id>.webp. */
export const jeitos = [
  { id: 'pedir-loja', nome: 'Na loja', texto: 'Peça no balcão, veja o copo ser montado na sua frente e tome aqui mesmo, nos banquinhos.', acao: 'Ver no mapa', mensagem: '', alt: 'Copo de açaí em camadas sobre o balcão da loja, com banquinhos ao fundo' },
  { id: 'pedir-retirada', nome: 'Retirada', texto: 'Mande o pedido pelo WhatsApp e passe para buscar. A gente só bate quando você avisa que está chegando.', acao: 'Pedir e buscar', mensagem: 'Oi, Pupra! Quero pedir para retirar na loja:', alt: 'Dois copos de açaí com tampa ao lado de uma sacola de papel' },
  { id: 'pedir-entrega', nome: 'Entrega', texto: 'Levamos no bairro e na vizinhança, em bolsa térmica. A taxa e o tempo saem na conversa, antes de você confirmar.', acao: 'Pedir em casa', mensagem: 'Oi, Pupra! Quero pedir para entrega. Meu endereço é:', alt: 'Moto de entrega com dois copos de açaí na caixa térmica aberta' },
] as const;
export const pagamento = 'Aceitamos Pix, cartão e dinheiro nos três.';

export interface Avaliacao {
  nome: string;
  contexto: string;
  texto: string;
  icone: string;
  /** de 1 a 5. Só preencha com a nota que o cliente realmente deu. */
  nota?: 1 | 2 | 3 | 4 | 5;
}
/* Espaços reservados: troque por avaliações reais, com autorização de quem escreveu. */
export const avaliacoes: readonly Avaliacao[] = [
  { nome: 'Nome do cliente', contexto: 'Na loja', icone: 'banana', texto: 'Aqui entra quem tomou na loja: o que pediu e se o açaí veio grosso.' },
  { nome: 'Nome do cliente', contexto: 'Entrega', icone: 'morango', texto: 'Aqui entra quem pediu em casa, contando se o copo chegou gelado.' },
  { nome: 'Nome do cliente', contexto: 'Monte o seu', icone: 'kiwi', texto: 'Aqui entra quem montou o próprio copo e quer contar a combinação.' },
  { nome: 'Nome do cliente', contexto: 'Pecado', icone: 'avela', texto: 'Aqui entra quem provou o Pecado e pode falar do creme de avelã.' },
  { nome: 'Nome do cliente', contexto: 'Família', icone: 'manga', texto: 'Aqui entra uma família falando do atendimento e do copo de 1 litro.' },
  { nome: 'Nome do cliente', contexto: 'Zero açúcar', icone: 'acai', texto: 'Aqui entra quem pede a base zero e quer dizer o que achou do sabor.' },
];

export const duvidas: readonly { p: string; r: string }[] = [
  { p: 'Como faço o pedido?', r: 'Peça um favorito direto pelo botão dele ou monte o seu: tamanho, base, recheio e complementos. No fim, toque em “Pedir no WhatsApp” e a mensagem já vai escrita com tudo o que você escolheu.' },
  { p: 'Quantos complementos já vêm no preço?', r: 'Dois no copo de 300 ml, três no de 500, quatro no de 700 e cinco no de 1 litro. Cada complemento a mais sai por R$ 3.' },
  { p: 'O açaí chega derretido?', r: 'O copo vai em embalagem térmica e sai da loja assim que é batido. Se a sua rua for longe, avise na mensagem para a gente reforçar o gelo.' },
  { p: 'Tem opção sem açúcar?', r: 'Tem a base Zero açúcar, só com a polpa. Para manter sem açúcar até o fim, combine com frutas, castanha e coco ralado.' },
  { p: 'Tem opção sem leite?', r: 'As bases de açaí são feitas sem leite. Leite em pó, leite condensado, creme de ninho e creme de avelã levam. Se você tem alergia, conte na mensagem do pedido.' },
  { p: 'Quais são as formas de pagamento?', r: 'Pix, cartão e dinheiro, na loja ou na entrega. Avise na mensagem se precisar de troco.' },
];
