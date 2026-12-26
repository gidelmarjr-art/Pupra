import { bases, complemento, complementoIds, grupos, maximoRecheios, precoExtra, recheios, tamanhos, type BaseId, type ComplementoId, type RecheioId, type TamanhoId } from './dados';

/* Medidas do copo. Unidade: largura da boca. */
export const ALTURA = 716 / 546;
/** altura da elipse da boca */
export const BOCA = 0.285;
/** do alto da foto até onde a primeira camada se apoia */
const APOIO = 0.253;
/** largura do fundo do copo */
export const FUNDO = 0.62;

export interface Camada {
  id: ComplementoId;
  /** nome do arquivo em public/img */
  foto: string;
  largura: number;
  altura: number;
  /** alto da camada, contado do alto do copo para baixo (negativo = acima da boca) */
  topo: number;
}

/** Empilha os complementos num domo sobre o copo, na ordem do copo e não na dos toques. */
export function empilhar(escolhidos: readonly ComplementoId[]): { camadas: Camada[]; topo: number } {
  const ids = complementoIds.filter((id) => escolhidos.includes(id));
  let y = APOIO;
  let topo = 0;
  // com muitas camadas cada uma aparece um pouco menos, para o domo não virar torre
  const passo = ids.length > 4 ? 0.155 : 0.19;
  const camadas = ids.map((id, i) => {
    const { razao, fio } = complemento(id);
    const calda = !!fio;
    const sobre = calda && i > 0;
    // a calda cobre o alto do domo e escorre por cima do que está embaixo
    const largura = calda ? (i ? (0.95 - (i - 1) * 0.09) * 0.94 : 0.98) : 0.95 - i * 0.09;
    const altura = largura * (sobre ? fio : razao);
    const c: Camada = { id, foto: sobre ? `fio-${id}` : id, largura, altura, topo: sobre ? topo - 0.035 : y - altura * (calda ? 0.6 : 1) };
    y -= largura * passo;
    topo = Math.min(topo, c.topo);
    return c;
  });
  return { camadas, topo };
}

export interface Montagem {
  tamanho: TamanhoId | null;
  base: BaseId | null;
  recheio: readonly RecheioId[];
  complementos: readonly ComplementoId[];
}

export function precoDe({ tamanho, base, recheio, complementos }: Montagem) {
  if (!tamanho) return 0;
  const t = tamanhos[tamanho];
  return t.preco + (base ? bases[base].preco : 0) + recheio.reduce((s, r) => s + recheios[r].preco, 0) + Math.max(0, complementos.length - t.inclusos) * precoExtra;
}

/** Por que não cabe mais um; undefined = cabe. */
export function barreira({ tamanho, complementos }: Montagem, id: ComplementoId): string | undefined {
  if (!tamanho || complementos.includes(id)) return undefined;
  const t = tamanhos[tamanho];
  const g = grupos.find((x) => x.id === complemento(id).grupo)!;
  if (complementos.length >= t.limite) return `No copo de ${volume(tamanho)} cabem ${t.limite} complementos. Tire um para trocar.`;
  if (complementos.filter((c) => complemento(c).grupo === g.id).length >= g.limite) return `${g.nome}: até ${g.limite} por copo. Tire um para trocar.`;
  return undefined;
}
export const barreiraRecheio = (recheio: readonly RecheioId[], id: RecheioId) =>
  !recheio.includes(id) && recheio.length >= maximoRecheios ? `Cabem ${maximoRecheios} recheios no meio. Tire um para trocar.` : undefined;

export const volume = (t: TamanhoId) => `${tamanhos[t].rotulo} ${tamanhos[t].unidade}`;

export const reais = (v: number) =>
  `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

/** Recorte ondulado de uma faixa no meio do copo; a curva acompanha a frente redonda dele. */
export function faixa(centro: number, meia: number, semente: number) {
  const N = 28;
  const borda = (lado: 1 | -1) => Array.from({ length: N + 1 }, (_, i) => {
    const x = i / N;
    const curva = 7.5 * Math.sqrt(Math.max(0, 1 - (2 * x - 1) ** 2));
    const onda = Math.sin(x * 9 + semente) * 1.7 + Math.sin(x * 17 + semente * 2.3 + lado) * 0.9;
    return `${(x * 100).toFixed(1)}% ${(centro + lado * meia + curva + (meia ? onda : 0)).toFixed(2)}%`;
  });
  return `polygon(${[...borda(-1), ...borda(1).reverse()].join(', ')})`;
}
