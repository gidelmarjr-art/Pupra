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

/* A foto de cada base é base-<id>.webp. `cor` pinta a superfície enquanto o copo enche. */
export const bases = {
  tradicional: { nome: 'Tradicional', frase: 'Açaí com guaraná', preco: 0, cor: '#6d2464' },
  banana: { nome: 'Com banana', frase: 'Batido com a fruta', preco: 0, cor: '#a86c97' },
  morango: { nome: 'Com morango', frase: 'Batido com a fruta', preco: 0, cor: '#b02a65' },
  zero: { nome: 'Zero açúcar', frase: 'Só a polpa', preco: 3, cor: '#432060' },
  cupuacu: { nome: 'Cupuaçu', frase: 'Creme da fruta', preco: 4, cor: '#f1e6cc' },
} as const;
export type BaseId = keyof typeof bases;
export const baseIds = Object.keys(bases) as BaseId[];

/* Camada no meio do copo: recheio-<id>.webp e icone-<icone>.webp. */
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
  /** altura / largura da foto da camada */
  razao: number;
  /** caldas: altura / largura de fio-<id>.webp, a versão que escorre sobre outros complementos */
  fio?: number;
}
/* Fotos: <id>.webp é a camada no copo; icone-<id>.webp é o ícone. A ordem aqui é a do copo, de baixo para cima. */
export const complementos = {
  banana: { nome: 'Banana', grupo: 'fruta', razao: 0.4981 },
  manga: { nome: 'Manga', grupo: 'fruta', razao: 0.5811 },
  kiwi: { nome: 'Kiwi', grupo: 'fruta', razao: 0.5661 },
  uva: { nome: 'Uva verde', grupo: 'fruta', razao: 0.579 },
  morango: { nome: 'Morango', grupo: 'fruta', razao: 0.4728 },
  mirtilo: { nome: 'Mirtilo', grupo: 'fruta', razao: 0.4949 },
  castanha: { nome: 'Castanha', grupo: 'crocante', razao: 0.4412 },
  granola: { nome: 'Granola', grupo: 'crocante', razao: 0.4384 },
  pacoca: { nome: 'Paçoca', grupo: 'crocante', razao: 0.4433 },
  granulado: { nome: 'Granulado', grupo: 'crocante', razao: 0.4847 },
  coco: { nome: 'Coco ralado', grupo: 'crocante', razao: 0.4384 },
  'leite-em-po': { nome: 'Leite em pó', grupo: 'crocante', razao: 0.4869 },
  'leite-condensado': { nome: 'Leite condensado', grupo: 'calda', razao: 0.5875, fio: 0.6055 },
  avela: { nome: 'Creme de avelã', grupo: 'calda', razao: 0.6279, fio: 0.623 },
  'calda-morango': { nome: 'Calda de morango', grupo: 'calda', razao: 0.646, fio: 0.6 },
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
  /** altura / largura da foto fav-<id>.webp */
  razao: number;
  /** ícones que saltam do copo quando ele está no centro */
  icones: readonly [string, string, string, string];
  fundo: string;
  texto: 'claro' | 'escuro';
}
export const favoritos: readonly Favorito[] = [
  { id: 'raiz', nome: 'Raiz', frase: 'Banana, granola e um fio de mel. Do jeito que começou.', preco: 22, razao: 1.8368, icones: ['banana', 'granola', 'acai', 'banana'], fundo: '#FFC21A', texto: 'escuro' },
  { id: 'ninho', nome: 'Ninho', frase: 'Morango, leite em pó e creme de ninho até o fundo do copo.', preco: 26, razao: 1.8091, icones: ['morango', 'leite-em-po', 'leite-condensado', 'morango-meio'], fundo: '#FF6F91', texto: 'escuro' },
  { id: 'tropico', nome: 'Trópico', frase: 'Manga, kiwi e coco ralado. Verão o ano inteiro.', preco: 24, razao: 1.8087, icones: ['manga', 'kiwi', 'coco-fruta', 'manga'], fundo: '#A5E02B', texto: 'escuro' },
  { id: 'pecado', nome: 'Pecado', frase: 'Creme de avelã escorrendo, morango e granulado.', preco: 28, razao: 1.8514, icones: ['avela', 'morango', 'granulado', 'canudo'], fundo: '#C9162B', texto: 'claro' },
  { id: 'arraia', nome: 'Arraiá', frase: 'Paçoca, castanha e banana, com fio de caramelo.', preco: 26, razao: 1.7207, icones: ['pacoca', 'castanha', 'banana', 'pacoca'], fundo: '#FF8A1F', texto: 'escuro' },
  { id: 'geleira', nome: 'Geleira', frase: 'Mirtilo, coco ralado e leite em pó por cima.', preco: 26, razao: 1.7484, icones: ['mirtilo', 'coco', 'leite-em-po', 'mirtilo'], fundo: '#2456F0', texto: 'claro' },
];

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
