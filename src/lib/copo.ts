import { bases, complemento, grupos, maximoRecheios, precoExtra, recheios, tamanhos, type BaseId, type ComplementoId, type RecheioId, type TamanhoId } from './dados';

/* Medidas do copo visto de frente. Unidade: largura da foto do copo (o aro ocupa quase toda ela). */
export const ALTURA = 892 / 580;
/** do alto da foto até o aro */
export const ARO = 112 / 580;
/** quanto o morrinho de açaí sobe acima do aro quando há coisas em cima */
export const ASSENTO = 0.72;

export interface Peca {
  chave: string;
  id: ComplementoId;
  img: string;
  /** centro, a partir do meio do aro; y negativo = acima dele */
  x: number;
  y: number;
  w: number;
  h: number;
  giro: number;
  espelho: boolean;
  /** na frente ou atrás na boca do copo */
  frente: boolean;
  /** posição na fila de queda do seu complemento */
  vez: number;
}

/* Contorno do morrinho de açaí na foto: [distância do meio, altura]. */
const MORRO = [[0, 0.19], [0.08, 0.175], [0.14, 0.15], [0.21, 0.125], [0.29, 0.1], [0.34, 0.07], [0.41, 0.03], [0.46, 0]] as const;
function morro(x: number) {
  const d = Math.abs(x);
  const i = MORRO.findIndex(([a]) => a >= d);
  if (i < 0) return 0;
  if (i === 0) return MORRO[0][1];
  const [a, ha] = MORRO[i - 1]!, [b, hb] = MORRO[i]!;
  return ha + ((hb - ha) * (d - a)) / (b - a);
}

/** Sorteio que dá sempre o mesmo resultado: o servidor e o navegador montam a mesma pilha. */
function sorteio(texto: string) {
  let s = 2166136261;
  for (const c of texto) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  return () => { s = Math.imul(s ^ (s >>> 15), 2246822507); s = Math.imul(s ^ (s >>> 13), 3266489909); return ((s ^= s >>> 16) >>> 0) / 4294967296; };
}

const CELAS = 81;
const xDe = (i: number) => i / (CELAS - 1) - 0.5;

/**
 * Solta as peças uma a uma: cada peça procura o vão mais baixo e assenta ali, encostada nas de baixo.
 * Há duas fileiras, a do fundo sobre o morrinho e a da frente junto ao aro, e cada complemento se divide entre elas.
 * O que já está no copo não se mexe quando chega outra coisa. A calda fica fora: vai sempre por cima.
 */
export function empilhar(escolhidos: readonly ComplementoId[]): { pecas: Peca[]; topo: number; calda: ComplementoId | undefined } {
  const fundo = Array.from({ length: CELAS }, (_, i) => morro(xDe(i)) * ASSENTO);
  const beira = fundo.map((h) => h * 0.3);
  const pecas: Peca[] = [];
  for (const id of escolhidos) {
    const { solta } = complemento(id);
    if (!solta) continue;
    const acaso = sorteio(id);
    const postas: [number, boolean][] = [];
    const vira = escolhidos.indexOf(id) % 2;
    for (let vez = 0; vez < solta.n; vez++) {
      const v = Math.floor(((vez + acaso() * 0.6) % solta.razoes.length)) % solta.razoes.length;
      const w = solta.w * (0.92 + acaso() * 0.18), h = w * solta.razoes[v]!, meia = w * 0.42;
      const frente = vez % 2 === vira, chao = frente ? beira : fundo;
      let melhor = { nota: Infinity, x: 0, base: 0 };
      for (let k = 4; k < CELAS - 4; k++) {
        const x = xDe(k);
        let alto = 0, soma = 0, n = 0;
        for (let i = 0; i < CELAS; i++) if (Math.abs(xDe(i) - x) <= meia) { alto = Math.max(alto, chao[i]!); soma += chao[i]!; n++; }
        const base = alto * 0.55 + (soma / n) * 0.45;
        // quanto mais alto, mais perto do meio: a pilha fecha em domo
        if (Math.abs(x) + w * 0.36 > 0.475 - Math.max(0, base - (frente ? 0.02 : 0.1)) * 0.62) continue;
        const perto = postas.reduce((s, [p, f]) => s + Math.max(0, 1 - Math.abs(p - x) / (w * (f === frente ? 1.7 : 1))), 0);
        const nota = base + perto * 0.13 + acaso() * 0.045;
        if (nota < melhor.nota) melhor = { nota, x, base };
      }
      if (melhor.nota === Infinity) continue;
      const pe = Math.max(-0.03, melhor.base - h * solta.afunda);
      pecas.push({ chave: `${id}-${vez}`, id, img: `pecas/${id}-${v + 1}`, x: melhor.x, y: -(pe + h / 2), w, h, giro: (acaso() - 0.5) * 2 * solta.giro + melhor.x * solta.giro, espelho: acaso() > 0.5, frente, vez });
      postas.push([melhor.x, frente]);
      for (let i = 0; i < CELAS; i++) {
        const d = (xDe(i) - melhor.x) / (w / 2);
        if (Math.abs(d) < 1) chao[i] = Math.max(chao[i]!, pe + h * 0.8 * Math.sqrt(1 - d * d));
      }
    }
  }
  return { pecas, topo: Math.max(...fundo, ...beira), calda: escolhidos.find((id) => !complemento(id).solta) };
}

/** Alturas do açaí, de 0 (fundo) a 1 (aro): onde fica a superfície depois de `n` complementos num copo que enche com `cheioCom`. */
export function nivelDe(n: number, cheioCom: number) {
  const piso = cheioCom <= 3 ? 0.4 : 0.3;
  return Math.min(1, piso + ((1 - piso) * n) / cheioCom);
}
/** da superfície até o alto da foto, em larguras de copo */
export const alturaDe = (nivel: number) => ALTURA - 0.05 - (ALTURA - 0.05 - ARO) * nivel;
/** meia largura do copo por dentro, naquela altura */
const meiaLargura = (nivel: number) => 0.345 + 0.12 * nivel;

/* Nenhuma camada fica reta: [inclinação, onda, fase] de cada copo/janela-<n>.webp. Igual a `meio` em scripts/pecas.mjs. */
const ONDA = [[0.075, 0.022, 0.4], [-0.085, 0.026, 2.2], [0.04, 0.034, 4.1]] as const;

export interface PecaDentro { chave: string; img: string; x: number; y: number; w: number; h: number; giro: number; /** de lado na curva do copo, a peça parece mais fina */ curva: number; vez: number }
export interface Camada { id: ComplementoId; nivel: number; y: number; janela: number; pecas: PecaDentro[] }

/**
 * As camadas do meio: cada complemento cai sobre o açaí que já está no copo e se espalha junto à parede,
 * e a próxima dose de açaí o cobre. Só fica de fora quem chega com o copo já cheio.
 */
export function rechear(escolhidos: readonly ComplementoId[], cheioCom: number): Camada[] {
  return escolhidos.flatMap((id, i) => {
    const nivel = nivelDe(i, cheioCom);
    if (nivel >= 1) return [];
    const { solta } = complemento(id), y = alturaDe(nivel) - 0.015, meia = meiaLargura(nivel);
    const camada = { id, nivel, y, janela: (i % 3) + 1 };
    const [inclina, onda, fase] = ONDA[i % 3]!;
    if (!solta) return [{ ...camada, pecas: [] }];
    const acaso = sorteio(`dentro-${id}`), fotos = solta.dentro ?? solta.razoes.map((_, k) => k + 1);
    const w0 = solta.w * (solta.w < 0.2 ? 1 : 0.94), filas = solta.w < 0.14 ? 3 : solta.w < 0.2 ? 2 : 1;
    const pecas: PecaDentro[] = [];
    for (let f = 0; f < filas; f++) {
      const n = Math.max(4, Math.round((meia * 2.75) / (w0 * 0.86)));
      for (let k = 0; k < n; k++) {
        const ang = ((k + 0.5 + (f % 2 ? 0.5 : 0) + (acaso() - 0.5) * 0.45) / n - 0.5) * 2.75; // em volta da parede, em radianos
        const curva = Math.max(0.42, Math.cos(ang)), foto = fotos[Math.floor(acaso() * fotos.length)]!, w = w0 * (0.9 + acaso() * 0.2), h = w * solta.razoes[foto - 1]!;
        const x = Math.sin(ang) * (meia - w * 0.3 * curva);
        pecas.push({ chave: `d-${id}-${f}-${k}`, img: `pecas/${id}-${foto}`, x, y: y + inclina * x + onda * Math.sin(x * 7 + fase) + (f - (filas - 1) / 2) * w0 * 0.62 + (acaso() - 0.5) * 0.07, w, h, giro: (acaso() - 0.5) * Math.max(50, solta.giro * 2), curva, vez: pecas.length });
      }
    }
    return [{ ...camada, pecas }];
  });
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
