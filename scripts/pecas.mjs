// Peças soltas, copo visto de frente, jorros e caldas: fontes-img/ -> public/img/.
import sharp from 'sharp';
import { destino } from './destino.mjs';
const S = 'fontes-img/';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const cru = async (img) => { const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { d: data, W: info.width, H: info.height }; };
const img = ({ d, W, H }) => sharp(d, { raw: { width: W, height: H, channels: 4 } });
const gravar = (p, nome, largura) => (largura ? img(p).resize({ width: largura, withoutEnlargement: true }) : img(p)).webp({ quality: 88, alphaQuality: 95 }).toFile(destino(nome));
const luz = (d, i) => (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
const passo = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Troca a cor mantendo luz e textura; `meio` é a luz da foto que recebe o tom do meio. */
function tingir(p, [s, m, l], meio) {
  const [S0, M, L] = [s, m, l].map(hex), o = Buffer.from(p.d);
  for (let i = 0; i < o.length; i += 4) {
    const u = luz(p.d, i);
    for (let c = 0; c < 3; c++) o[i + c] = Math.round(u < meio ? S0[c] + (M[c] - S0[c]) * (u / meio) : M[c] + (L[c] - M[c]) * Math.min(1, (u - meio) / (1 - meio)));
  }
  return { ...p, d: o };
}

/** Peças de uma folha em grade: cada uma no seu arquivo, sem sobras das vizinhas. */
const medidas = {};
async function folha(arq, cols, lins, nomes, largura) {
  const { d, W, H } = await cru(sharp(`${S}${arq}.png`));
  const rot = new Int32Array(W * H), partes = [null];
  for (let i = 0; i < W * H; i++) {
    if (rot[i] || d[i * 4 + 3] < 24) continue;
    const p = { n: 0, sx: 0, sy: 0 }, id = partes.push(p) - 1, pilha = [i]; rot[i] = id;
    while (pilha.length) {
      const q = pilha.pop(), x = q % W, y = (q / W) | 0; p.n++; p.sx += x; p.sy += y;
      for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { if (a < 0 || b < 0 || a >= W || b >= H) continue; const k = b * W + a; if (!rot[k] && d[k * 4 + 3] >= 24) { rot[k] = id; pilha.push(k); } }
    }
  }
  const saidas = {};
  for (const [c, nome] of nomes.entries()) {
    if (!nome) continue;
    const meu = partes.map((p) => p && p.n > 30 && Math.min(cols - 1, (p.sx / p.n / W * cols) | 0) + cols * Math.min(lins - 1, (p.sy / p.n / H * lins) | 0) === c);
    const o = Buffer.alloc(W * H * 4); let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let i = 0; i < W * H; i++) if (meu[rot[i]]) { d.copy(o, i * 4, i * 4, i * 4 + 4); const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const p = await cru(sharp(o, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }));
    saidas[nome] = p; medidas[nome] = +(p.H / p.W).toFixed(3);
    if (largura) await gravar(p, nome, largura);
  }
  return saidas;
}
const quatro = (n, k = 4) => Array.from({ length: k }, (_, i) => `p-${n}-${i + 1}`);

const BASES = {
  banana: [['#4a2338', '#a8718f', '#f3d9e4'], 0.17], morango: [['#4a0618', '#b0214f', '#ffb3c6'], 0.17],
  zero: [['#0a0306', '#2b1019', '#cbb4bd'], 0.17], cupuacu: [['#b9a27c', '#efe2c4', '#fffdf6'], 0.14],
};
const CREMES = { avela: [['#2b1207', '#8a4a20', '#e2b184'], 0.7], morango: [['#5a0410', '#d0202f', '#ff9c98'], 0.7] };

async function copos() {
  // recorte comum: aro com 570 de largura, começando em x = 5; o aro fica em y = 112
  const caixa = (left) => sharp(`${S}f-copos.png`).extract({ left, top: 66, width: 580, height: 892 });
  const [liso, casa] = await Promise.all([cru(caixa(100)), cru(caixa(858))]);
  const { W, H } = liso, ARO = 112;
  const partir = (p, corpo) => { const o = Buffer.from(p.d); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x - W / 2) / 285, linha = ARO - 6 * Math.sqrt(Math.max(0, 1 - u * u)) * -1 - 6; const k = Math.min(1, Math.max(0, y - linha + 0.5)); o[(y * W + x) * 4 + 3] *= corpo ? k : 1 - Math.min(1, Math.max(0, y - linha - 8)); } return { d: o, W, H }; };
  const guardar = async (p, nome) => { await gravar(partir(p, true), `copo-${nome}`); await img(partir(p, false)).extract({ left: 0, top: 0, width: W, height: ARO + 14 }).webp({ quality: 88 }).toFile(destino(`monte-${nome}`)); };
  await Promise.all([guardar(liso, 'tradicional'), guardar(casa, 'casa'), ...Object.entries(BASES).map(([n, [t, m]]) => guardar(tingir(liso, t, m), n))]);

  // veios de creme tirados do copo mesclado, para pôr sobre qualquer base
  const veio = Buffer.from(casa.d);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, [r, g, b] = [casa.d[i], casa.d[i + 1], casa.d[i + 2]];
    const claro = passo(0.42, 0.66, luz(casa.d, i)) * passo(0.72, 0.84, g / Math.max(1, r)); // creme é quase neutro; o brilho sobre o açaí é rosado
    veio[i + 3] = casa.d[i + 3] * claro * passo(ARO + 14, ARO + 26, y);
  }
  const v = { d: veio, W, H };
  await Promise.all([gravar(v, 'veio-ninho'), ...Object.entries(CREMES).map(([n, [t, m]]) => gravar(tingir(v, t, m), `veio-${n}`))]);

  // copo vazio: o que era preto vira transparência
  const q = await cru(sharp(`${S}f-vazio.png`).extract({ left: 111, top: 108, width: 799, height: 1068 }).resize(570, 892 - 96, { fit: 'fill' }));
  for (const [nome, cor, forca] of [['copo-vidro', 255, 1], ['copo-vidro-escuro', 96, 0.62]]) {
    const o = Buffer.alloc(W * H * 4);
    for (let y = 0; y < q.H; y++) for (let x = 0; x < q.W; x++) {
      const i = (y * q.W + x) * 4, k = ((y + 94) * W + x + 5) * 4; if (y + 94 >= H) continue;
      o[k] = o[k + 1] = cor; o[k + 2] = Math.min(255, cor + 8);
      o[k + 3] = Math.min(255, (Math.max(0, luz(q.d, i) - 0.05) * 1.05 * forca + 0.05) * q.d[i + 3]);
    }
    await gravar({ d: o, W, H }, nome);
  }
}

async function jorros() {
  const j = await folha('f-jorros', 2, 1, ['acai', 'creme'], 0);
  // espelhado na vertical para correr sem emenda
  const tira = async (p, nome) => {
    const um = await img(p).resize({ width: 150 }).extract({ left: 0, top: 6, width: 150, height: Math.floor(p.H * 150 / p.W) - 12 }).png().toBuffer();
    const h = (await sharp(um).metadata()).height, outro = await sharp(um).flip().png().toBuffer();
    await sharp({ create: { width: 150, height: h * 2, channels: 4, background: '#0000' } }).composite([{ input: um, left: 0, top: 0 }, { input: outro, left: 0, top: h }]).webp({ quality: 85 }).toFile(destino(`jorro-${nome}`));
    medidas[`jorro-${nome}`] = +(h * 2 / 150).toFixed(3);
  };
  await Promise.all([tira(j.acai, 'tradicional'), tira(j.creme, 'ninho'), ...Object.entries(BASES).map(([n, [t]]) => tira(tingir(j.acai, t, 0.2), n)), ...Object.entries(CREMES).map(([n, [t]]) => tira(tingir(j.creme, t, 0.9), n === 'morango' ? 'geleia' : n))]);
}

async function caldas() {
  const { x } = await folha('f-calda', 1, 1, ['x'], 0);
  for (let i = 3; i < x.d.length; i += 4) x.d[i] = 255 * passo(0.3, 0.85, x.d[i] / 255); // tira o halo
  medidas.calda = +(x.H / x.W).toFixed(3);
  await Promise.all([gravar(x, 'fio-leite-condensado', 800), gravar(tingir(x, ['#1c0a04', '#5a2a12', '#d79a68'], 0.86), 'fio-avela', 800), gravar(tingir(x, ['#4a020c', '#b3101b', '#ff8f88'], 0.88), 'fio-calda-morango', 800)]);
}

/** Roxo vira açaí e verde-limão vira branco (nas fotos, creme, e só onde `banco` diz): ícones 3D e fotos entram na paleta. */
async function sobrio(origem, nome, largura, foto = false, banco = () => false) {
  const p = await cru(sharp(origem).resize({ width: largura, withoutEnlargement: true })), { d } = p;
  for (let i = 0; i < d.length; i += 4) {
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]], M = Math.max(r, g, b), m = Math.min(r, g, b), c = M - m;
    if (c < 8) continue;
    const h = 60 * (M === r ? ((g - b) / c + 6) % 6 : M === g ? (b - r) / c + 2 : (r - g) / c + 4), forca = foto ? passo(5, 20, c) : passo(8, 60, c);
    const roxo = passo(222, 246, h) * (1 - passo(300, foto ? 312 : 326, h)) * forca, lima = passo(56, 64, h) * (1 - passo(105, 125, h)) * forca * (foto ? 0 : 1);
    const x = (i / 4) % p.W / p.W, y = ((i / 4 / p.W) | 0) / p.H, creme = foto && banco(x, y) ? passo(42, 48, h) * (1 - passo(80, 90, h)) * passo(0.34, 0.46, c / M) * passo(14, 34, c) : 0;
    const l = luz(d, i), k = Math.max(roxo, lima, creme);
    const alvo = lima > roxo ? [0.95, 0.92, 0.93].map((q) => 255 * q * Math.min(1, 0.35 + l * 0.8)) : creme > roxo ? [l * 330, l * 305, l * 292] : foto ? [l * 318 + 6, l * 122 + Math.max(0, l - 0.4) * 240, l * 190 + Math.max(0, l - 0.4) * 150] : [30 + l * 300, l * 75 + Math.max(0, l - 0.35) * 380, 10 + l * 190 + Math.max(0, l - 0.35) * 200];
    for (let q = 0; q < 3; q++) d[i + q] = Math.min(255, Math.round(d[i + q] * (1 - k) + alvo[q] * k));
  }
  await img(p).webp({ quality: foto ? 82 : 88, alphaQuality: 95 }).toFile(destino(nome));
}
async function icones() {
  const nomes = ['', 'moto', 'gelo', '', '', 'liquidificador', '', 'conversa', 'copo'].map((n) => n && `3d-${n}`), f = await folha('ico3', 3, 3, nomes, 0);
  await Promise.all(nomes.filter(Boolean).map(async (n) => sobrio(await img(f[n]).png().toBuffer(), n, 400)));
}

/** Cena do convite: já foi fotografada na paleta, só muda de formato. */
const cena = () => sharp(`${S}cena2.png`).webp({ quality: 86 }).toFile(destino('foto-cena'));

/** Janelas irregulares por onde as camadas de dentro aparecem na parede do copo: transparente = açaí por cima da fruta. */
async function janelas() {
  const W = 600, H = 276; // 1 x 0,46 larguras de copo
  const meio = (n, x) => [[0.075, 0.022, 0.4], [-0.085, 0.026, 2.2], [0.04, 0.034, 4.1]][n - 1].reduce((s, v, k, [t, a, f]) => (k ? s : t * x + a * Math.sin(x * 7 + f)), 0); // igual a ONDA em lib/copo.ts
  const acaso = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const ruido = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = passo(0, 1, x - i), v = passo(0, 1, y - j), m = (a, b, t) => a + (b - a) * t; return m(m(acaso(i, j, s), acaso(i + 1, j, s), u), m(acaso(i, j + 1, s), acaso(i + 1, j + 1, s), u), v); };
  const varios = (x, y, s) => ruido(x, y, s) * 0.55 + ruido(x * 2.1, y * 2.1, s + 9) * 0.29 + ruido(x * 4.7, y * 4.7, s + 21) * 0.16;
  await Promise.all([1, 2, 3].map(async (n) => {
    const o = Buffer.alloc(W * H * 4), t = Buffer.alloc(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, dy = (y - H / 2) / W - meio(n, x / W - 0.5), cima = dy < 0;
      const vao = 0.052 + 0.1 * varios(x / 74, cima ? 3 : 40, n * 13); // meia altura da janela, diferente em cima e embaixo
      const lingua = passo(0.66, 0.7, varios(x / 52, y / 30, n * 31)); // açaí espalhado por cima das peças
      const fecha = Math.max(passo(-0.004, 0.006, Math.abs(dy) - vao), lingua);
      o[i] = o[i + 1] = o[i + 2] = 255; o[i + 3] = Math.round(255 * (1 - fecha));
      t[i] = 34; t[i + 1] = 6; t[i + 2] = 20; t[i + 3] = 255 - o[i + 3];
    }
    const p = { d: o, W, H };
    await img(p).webp({ quality: 80, alphaQuality: 90 }).toFile(destino(`janela-${n}`));
    // a sombra que o açaí faz sobre as peças: a mesma borda, desfocada
    const s = await cru(img({ d: t, W, H }).blur(6));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; s.d[i] = 34; s.d[i + 1] = 6; s.d[i + 2] = 20; s.d[i + 3] = Math.round((0.05 + 0.5 * s.d[i + 3] / 255) * 255 * (1 - passo(0.13, 0.185, Math.abs((y - H / 2) / W - meio(n, x / W - 0.5))))); }
    await img(s).webp({ quality: 70, alphaQuality: 80 }).toFile(destino(`sombra-${n}`));
  }));
}

await Promise.all([
  janelas(), cena(), icones(), ...[['loja', 1400], ['maos', 900], ['batida', 900]].map(([n, w]) => sobrio(`${S}${n}.png`, `foto-${n}`, w, true, n === 'loja' ? (x, y) => y > 0.575 && x > 0.165 && x < 0.73 && (x > 0.21 || y > 0.66) : undefined)),
  sharp(`${S}marmore.png`).extract({ left: 100, top: 420, width: 800, height: 120 }).resize(600, 60, { fit: 'fill' }).webp({ quality: 80 }).toFile(destino('foto-superficie')),
  folha('pec1', 4, 3, [...quatro('morango'), ...quatro('banana'), ...quatro('kiwi')], 300),
  folha('pec2', 4, 3, [...quatro('manga'), ...quatro('uva'), ...quatro('mirtilo')], 260),
  folha('pec3', 4, 3, [...quatro('granola'), ...quatro('castanha'), ...quatro('pacoca')], 240),
  folha('pec4', 3, 3, [...quatro('granulado', 3), ...quatro('coco', 3), ...quatro('leite-em-po', 3)], 360),
  copos(), jorros(), caldas(),
]);
console.log(JSON.stringify(medidas));
