// Recorta as folhas geradas (fontes-img/) nas peças usadas pelo site (public/img/).
import sharp from 'sharp';
const S = 'fontes-img/', D = 'public/img/';
const medidas = {};

/** Separa as peças de uma folha transparente em colunas x linhas. */
async function folha(arq, cols, lins, nomes, largura, corte = 24, destino = D) {
  const { data, info } = await sharp(`${S}${arq}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const rot = new Int32Array(W * H), partes = [null];
  const pilha = [];
  for (let i = 0; i < W * H; i++) {
    if (rot[i] || data[i * 4 + 3] < corte) continue;
    const id = partes.length, p = { n: 0, sx: 0, sy: 0 };
    partes.push(p); rot[i] = id; pilha.push(i);
    while (pilha.length) {
      const q = pilha.pop(), x = q % W, y = (q / W) | 0;
      p.n++; p.sx += x; p.sy += y;
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const k = ny * W + nx;
        if (!rot[k] && data[k * 4 + 3] >= corte) { rot[k] = id; pilha.push(k); }
      }
    }
  }
  await Promise.all(nomes.map(async (nome, c) => {
    if (!nome) return;
    const meu = partes.map((p) => p && p.n > 30 && Math.min(cols - 1, (p.sx / p.n / W * cols) | 0) + cols * Math.min(lins - 1, (p.sy / p.n / H * lins) | 0) === c);
    const o = Buffer.alloc(W * H * 4);
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let i = 0; i < W * H; i++) if (meu[rot[i]]) {
      data.copy(o, i * 4, i * 4, i * 4 + 4);
      const x = i % W, y = (i / W) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    await sharp(o, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: y0, width: w, height: h })
      .resize({ width: largura, withoutEnlargement: true }).webp({ quality: 88, alphaQuality: 95 }).toFile(`${destino}${nome}.webp`);
    medidas[nome] = [w, h, +(h / w).toFixed(4)];
  }));
}

await Promise.all([
  folha('cam1', 1, 3, ['morango', 'banana', 'mirtilo'], 760),
  folha('cam2', 1, 3, ['kiwi', 'manga', 'uva'], 760),
  folha('cam3', 1, 3, ['granola', 'pacoca', 'castanha'], 760),
  folha('cam4', 1, 3, ['coco', 'granulado', 'leite-em-po'], 760),
  folha('cam5', 1, 3, ['leite-condensado', 'avela', 'calda-morango'], 760),
  folha('cam6', 1, 3, ['fio-leite-condensado', 'fio-avela', 'fio-calda-morango'], 760),
  folha('ico1', 3, 3, ['morango', 'banana', 'kiwi', 'granola', 'pacoca', 'castanha', 'coco-fruta', '', 'uva'].map((n) => n && `icone-${n}`), 400),
  folha('ico2', 3, 3, ['mirtilo', 'manga', 'acai', '', 'leite-em-po', 'granulado', 'coco', 'calda-morango', 'canudo'].map((n) => n && `icone-${n}`), 400),
  folha('ico4', 2, 2, ['leite-condensado', 'avela', 'cupuacu', 'morango-meio'].map((n) => `icone-${n}`), 400),
  folha('ico3', 3, 3, ['coracao', 'moto', 'gelo', 'relogio', 'local', 'liquidificador', 'estrela', 'conversa', 'copo'].map((n) => `3d-${n}`), 400),
  folha('fav1', 3, 1, ['fav-raiz', 'fav-ninho', 'fav-tropico'], 700),
  folha('fav2', 3, 1, ['fav-pecado', 'fav-arraia', 'fav-geleira'], 700),
  folha('heroi2', 1, 1, ['heroi'], 1000),
  folha('copos', 2, 1, ['copo-vazio', 'copo-cheio'], 760, 6, S),
  ...[['textura', 1536], ['frutas', 1536], ['loja', 1400], ['maos', 900], ['cesto', 900], ['batida', 900]].map(([n, w]) =>
    sharp(`${S}${n}.png`).resize({ width: w, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`${D}foto-${n}.webp`)),
]);
console.log(JSON.stringify(medidas));
