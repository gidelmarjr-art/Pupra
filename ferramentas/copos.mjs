// Do par de copos gerado: tira o verde do copo vazio e recolore o cheio em cada base e recheio.
import sharp from 'sharp';
const D = 'public/img/';
const W = 546, H = 716;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ler = (f) => sharp(`fontes-img/${f}.webp`).resize(W, H, { fit: 'fill' }).ensureAlpha().raw().toBuffer();
const ler2 = (f) => sharp(`${D}${f}.webp`).ensureAlpha().raw().toBuffer();
const gravar = (b, f) => sharp(b, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 90, alphaQuality: 95 }).toFile(`${D}${f}.webp`);

const vazio = await ler('copo-vazio');
const plastico = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H * 4; i += 4) {
  const r = vazio[i], g = vazio[i + 1], b = vazio[i + 2], a0 = vazio[i + 3] / 255;
  // plástico é neutro: o que sobra de verde é fundo atravessando
  const n = (r + b) / 2, a = Math.max(0, 1 - Math.max(0, g - n) / 235);
  const v = a > 0.02 ? Math.min(255, n / a) : 0;
  plastico[i] = plastico[i + 1] = plastico[i + 2] = Math.max(v, 200);
  plastico[i + 3] = Math.round(255 * Math.min(1, Math.max(0.05, a) * a0));
}
await gravar(plastico, 'copo-vazio');
// sobre fundo branco o plástico precisa de cor para aparecer
const lilas = Buffer.from(plastico);
for (let i = 0; i < lilas.length; i += 4) { lilas[i] = 158; lilas[i + 1] = 132; lilas[i + 2] = 205; lilas[i + 3] = Math.min(255, lilas[i + 3] * 1.15); }
await gravar(lilas, 'copo-vazio-lilas');

const cheio = await ler('copo-cheio');
// nos tons claros o grão da foto vira sujeira: usa a luz suavizada
const liso = await sharp(cheio, { raw: { width: W, height: H, channels: 4 } }).blur(5).raw().toBuffer();
const claros = ['base-cupuacu', 'recheio-ninho', 'base-banana'];
const tons = {
  // sombra, meio, luz
  'base-tradicional': ['#1d0620', '#57164f', '#b56fae'],
  'base-banana': ['#4a2140', '#9c5f8a', '#e6bfd2'],
  'base-morango': ['#3d0524', '#9c1c55', '#f07fab'],
  'base-zero': ['#0f0618', '#33154a', '#8d6bb0'],
  'base-cupuacu': ['#a08a6a', '#f0e4c8', '#fffaf0'],
  'recheio-ninho': ['#b39b6b', '#f5e6bd', '#fffbea'],
  'recheio-avela': ['#2a1006', '#6e3517', '#c98a5a'],
  'recheio-morango': ['#5a0410', '#cf1f2f', '#ff8a86'],
};
await Promise.all(Object.entries(tons).map(async ([nome, t]) => {
  const [s, m, l] = t.map(hex), o = Buffer.from(cheio);
  for (let i = 0; i < o.length; i += 4) {
    const p = claros.includes(nome) ? liso : cheio;
    const [r, g, b] = [p[i], p[i + 1], p[i + 2]];
    const lum = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255, sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    const k = Math.min(1, Math.max(0, (sat - 0.06) / 0.1)); // plástico e brilho ficam como estão
    const u = Math.min(1, lum / 0.24);
    for (let c = 0; c < 3; c++) {
      const cor = u < 1 ? s[c] + (m[c] - s[c]) * u : m[c] + (l[c] - m[c]) * Math.min(1, (lum - 0.24) / 0.4);
      o[i + c] = Math.round([r, g, b][c] * (1 - k) + cor * k);
    }
  }
  await gravar(o, nome);
}));

// Copo da casa: açaí mesclado com creme na parede; a superfície continua a do tradicional.
{
  const trad = await ler2('base-tradicional'), o = Buffer.from(trad);
  const tex = await sharp('fontes-img/marmore.png').resize(W, H, { fit: 'cover' }).removeAlpha().raw().toBuffer();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, j = (y * W + x) * 3;
    const u = (x / W) * 2 - 1;
    // abaixo do aro da frente e acima do fundo do copo
    const aro = 78 + 82 * Math.sqrt(Math.max(0, 1 - u * u)) + 10;
    const dentro = Math.min(1, Math.max(0, (y - aro) / 6)) * Math.min(1, Math.max(0, (H - 14 - y) / 8));
    const [r, g, b] = [cheio[i], cheio[i + 1], cheio[i + 2]];
    const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    const k = dentro * Math.min(1, Math.max(0, (sat - 0.05) / 0.08));
    const luz = (0.3 * liso[i] + 0.59 * liso[i + 1] + 0.11 * liso[i + 2]) / 255;
    const meia = 0.47 - 0.155 * ((y - 80) / (H - 80)); // meia largura do copo nesta altura
    const borda = Math.min(1, Math.abs(u / 2) / meia);
    const s = Math.min(1.02, 0.72 + luz * 1.3) * (1 - 0.42 * borda ** 5); // brilho do copo e volume nas laterais
    for (let c = 0; c < 3; c++) o[i + c] = Math.min(255, Math.round(trad[i + c] * (1 - k) + tex[j + c] * s * k));
  }
  await gravar(o, 'base-casa');
}
